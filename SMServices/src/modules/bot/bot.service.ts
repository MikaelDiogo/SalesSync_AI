import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateBotDto } from './dto/create-bot.dto';
import { RecoverBotDto } from './dto/recover-bot.dto';
import { TranscriptionService } from '@modules/transcription/transcription.service';
import { AnalysisService } from '@modules/analysis/analysis.service';

@Injectable()
export class BotService {
  private readonly logger = new Logger(BotService.name);
  private readonly attendeeBaseUrl: string;
  private readonly attendeeApiKey: string;
  private readonly appBaseUrl: string;

  constructor(
    private readonly transcriptionService: TranscriptionService,
    private readonly analysisService: AnalysisService,
  ) {
    this.attendeeBaseUrl = process.env.ATTENDEE_BASE_URL ?? 'http://localhost:8000';
    this.attendeeApiKey = process.env.ATTENDEE_API_KEY ?? '';
    this.appBaseUrl = process.env.APP_BASE_URL ?? 'http://localhost:3000';
  }

  async createBot(dto: CreateBotDto) {
    const webhookUrl = `${this.appBaseUrl}/api/bots/webhook`;

    const response = await fetch(`${this.attendeeBaseUrl}/api/v1/bots`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${this.attendeeApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        meeting_url: dto.meetingUrl,
        bot_name: 'SM Services Bot',
        webhooks: [
          {
            url: webhookUrl,
            triggers: ['bot.state_change'],
          },
        ],
        metadata: {
          clientId: dto.clientId,
          leadId: dto.leadId,
          type: dto.type,
          sdrName: dto.sdrName,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Attendee API error: ${error}`);
    }

    return response.json();
  }

  async handleWebhook(payload: any) {
    // Formato manual de teste: { trigger, data: { bot_id, state } }
    // Formato real do Attendee: { event_type, new_state, bot_id, ... }
    let bot_id: string;

    if (payload.trigger === 'bot.state_change') {
      const { data } = payload;
      if (data?.state !== 'ended_with_transcript') return { received: true };
      bot_id = data.bot_id;
    } else if (payload.event_type) {
      if (payload.event_type !== 'post_processing_completed' || payload.new_state !== 'ended') {
        return { received: true };
      }
      bot_id = payload.bot_id;
    } else {
      return { received: true };
    }

    if (!bot_id) return { received: true };

    this.logger.log(`Reunião encerrada. Processando transcrição do bot ${bot_id}...`);

    const [botDetails, transcriptLines] = await Promise.all([
      this.fetchBot(bot_id),
      this.fetchTranscript(bot_id),
    ]);

    const metadata = botDetails.metadata ?? {};
    const { clientId, leadId, type, sdrName } = metadata;

    if (!clientId || !leadId || !type) {
      this.logger.error(`Metadados ausentes no bot ${bot_id}`);
      return { received: true };
    }

    const content = this.formatTranscript(transcriptLines);

    const transcription = await this.transcriptionService.create({
      clientId,
      leadId,
      type,
      content,
      sdrName,
    });

    this.logger.log(`Transcrição criada: ${transcription.id}. Iniciando análise...`);

    this.analysisService.analyze(transcription.id).catch((err) =>
      this.logger.error(`Erro na análise: ${err.message}`),
    );

    return { received: true, transcriptionId: transcription.id };
  }

  private async fetchBot(botId: string) {
    const response = await fetch(`${this.attendeeBaseUrl}/api/v1/bots/${botId}`, {
      headers: { 'Authorization': `Token ${this.attendeeApiKey}` },
    });
    return response.json();
  }

  private async fetchTranscript(botId: string): Promise<any[]> {
    const response = await fetch(`${this.attendeeBaseUrl}/api/v1/bots/${botId}/transcript`, {
      headers: { 'Authorization': `Token ${this.attendeeApiKey}` },
    });
    return response.json();
  }

  async recoverBot(botId: string, dto: RecoverBotDto) {
    this.logger.log(`Recuperando transcrição manual do bot ${botId}...`);

    const botDetails = await this.fetchBot(botId);

    const allowedStates = ['ended_with_transcript', 'ended'];
    if (!allowedStates.includes(botDetails.state)) {
      throw new BadRequestException(
        `Bot ${botId} ainda não terminou (estado atual: ${botDetails.state})`,
      );
    }

    const transcriptLines = await this.fetchTranscript(botId);

    if (!Array.isArray(transcriptLines) || transcriptLines.length === 0) {
      throw new NotFoundException(`Nenhuma transcrição encontrada para o bot ${botId}`);
    }

    const content = this.formatTranscript(transcriptLines);

    const transcription = await this.transcriptionService.create({
      clientId: dto.clientId,
      leadId: dto.leadId,
      type: dto.type,
      content,
    });

    this.logger.log(`Transcrição criada: ${transcription.id}. Iniciando análise...`);

    this.analysisService.analyze(transcription.id).catch((err) =>
      this.logger.error(`Erro na análise: ${err.message}`),
    );

    return { transcriptionId: transcription.id, message: 'Transcrição salva e análise iniciada' };
  }

  private formatTranscript(lines: any[]): string {
    if (!Array.isArray(lines) || lines.length === 0) return '';
    return lines
      .map((l) => `[${l.speaker_name ?? 'Desconhecido'}]: ${typeof l.transcription === 'object' ? l.transcription?.transcript ?? '' : l.transcription}`)
      .join('\n');
  }
}
