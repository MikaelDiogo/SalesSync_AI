import { Injectable, Logger } from '@nestjs/common';
import { SharepointWebhookDto } from './dto/sharepoint-webhook.dto';
import { TranscriptionService } from '@modules/transcription/transcription.service';
import { AnalysisService } from '@modules/analysis/analysis.service';
import { ClientService } from '@modules/client/client.service';
import { NotificationService } from '@modules/notification/notification.service';
import { NotificationType } from '@modules/notification/enums/notification-type.enum';

@Injectable()
export class SharepointService {
  private readonly logger = new Logger(SharepointService.name);

  constructor(
    private readonly transcriptionService: TranscriptionService,
    private readonly analysisService: AnalysisService,
    private readonly clientService: ClientService,
    private readonly notificationService: NotificationService,
  ) {}

  async handleWebhook(dto: SharepointWebhookDto) {
    this.logger.log(`Transcrição recebida do SharePoint: ${dto.filename} — cliente: ${dto.clientSlug}`);

    const client = await this.clientService.findBySlug(dto.clientSlug);

    const transcription = await this.transcriptionService.create({
      clientId: client.id,
      leadId: dto.leadId,
      type: dto.type,
      content: dto.content,
      sdrName: dto.sdrName,
      originalFilename: dto.filename,
    });

    await this.notificationService.create(
      NotificationType.TRANSCRIPTION_RECEIVED,
      'Transcrição recebida',
      `Arquivo "${dto.filename}" recebido para ${client.name} — Lead #${dto.leadId}`,
      { transcriptionId: transcription.id, clientSlug: dto.clientSlug, leadId: dto.leadId },
    );

    this.logger.log(`Transcrição criada: ${transcription.id}. Iniciando análise...`);

    this.analysisService
      .analyze(transcription.id)
      .then(async (analysis) => {
        await this.notificationService.create(
          NotificationType.ANALYSIS_COMPLETED,
          'Análise concluída',
          `Análise de "${dto.filename}" concluída — ${client.name} Lead #${dto.leadId} — Nota: ${analysis.score ?? '—'}`,
          { transcriptionId: transcription.id, analysisId: analysis.id, clientSlug: dto.clientSlug },
        );
      })
      .catch(async (err) => {
        this.logger.error(`Erro na análise: ${err.message}`);
        await this.notificationService.create(
          NotificationType.ANALYSIS_ERROR,
          'Erro na análise',
          `Falha ao analisar "${dto.filename}" — ${client.name} Lead #${dto.leadId}: ${err.message}`,
          { transcriptionId: transcription.id, clientSlug: dto.clientSlug },
        );
      });

    return { received: true, transcriptionId: transcription.id };
  }
}
