import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import * as mammoth from 'mammoth';
import { GraphService } from './graph.service';
import { TranscriptionService } from '@modules/transcription/transcription.service';
import { AnalysisService } from '@modules/analysis/analysis.service';
import { ClientService } from '@modules/client/client.service';
import { NotificationService } from '@modules/notification/notification.service';
import { NotificationType } from '@modules/notification/enums/notification-type.enum';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

interface DriveItem {
  id: string;
  name: string;
  file?: { mimeType: string };
  folder?: object;
}

@Injectable()
export class TeamsMonitorService {
  private readonly logger = new Logger(TeamsMonitorService.name);
  private readonly siteId: string;
  private readonly driveId: string;
  private readonly folderPath: string;

  // In-memory dedup cache para a sessão atual; persistência real usa DB via originalFilename
  private readonly seenFileIds = new Set<string>();

  constructor(
    private readonly graph: GraphService,
    private readonly transcriptionService: TranscriptionService,
    private readonly analysisService: AnalysisService,
    private readonly clientService: ClientService,
    private readonly notificationService: NotificationService,
    private readonly config: ConfigService,
  ) {
    this.siteId = config.get('GRAPH_SITE_ID') ?? '';
    this.driveId = config.get('GRAPH_DRIVE_ID') ?? '';
    this.folderPath = config.get('GRAPH_FOLDER_PATH') ?? 'General';

    if (this.siteId && this.driveId) {
      this.logger.log(`Monitoramento do Teams ativo — pasta: ${this.folderPath}`);
    } else {
      this.logger.warn('GRAPH_SITE_ID / GRAPH_DRIVE_ID não configurados. Monitoramento do Teams inativo.');
    }
  }

  @Cron('0 * * * * *') // a cada minuto
  async poll() {
    if (!this.graph.isConfigured || !this.siteId || !this.driveId) return;
    try {
      await this.scanFolder(this.folderPath);
    } catch (err) {
      this.logger.error(`Erro no monitoramento do Teams: ${(err as Error).message}`);
    }
  }

  private async scanFolder(folderPath: string) {
    const encoded = folderPath.split('/').map(encodeURIComponent).join('/');
    const { value: items } = await this.graph.get<{ value: DriveItem[] }>(
      `/sites/${this.siteId}/drives/${this.driveId}/root:/${encoded}:/children`,
    );

    for (const item of items) {
      if (item.folder) {
        await this.scanFolder(`${folderPath}/${item.name}`);
        continue;
      }
      if (!item.file) continue;

      const ext = item.name.split('.').pop()?.toLowerCase();
      if (!['txt', 'docx'].includes(ext ?? '')) continue;
      if (this.seenFileIds.has(item.id)) continue;

      await this.processFile(item, folderPath);
    }
  }

  private async processFile(item: DriveItem, folderPath: string) {
    // Derivar clientSlug a partir do nome da subpasta imediata
    const parts = folderPath.split('/');
    const subfolderName = parts[parts.length - 1].toLowerCase();

    const isScheduling = subfolderName === 'agendamentos';
    const type = isScheduling ? TranscriptionType.SCHEDULING : TranscriptionType.MEETING;
    const clientSlug = subfolderName;

    let client;
    try {
      client = await this.clientService.findBySlug(clientSlug);
    } catch {
      this.logger.warn(`Pasta "${subfolderName}" não corresponde a nenhum cliente. Pulando: ${item.name}`);
      this.seenFileIds.add(item.id);
      return;
    }

    // Checar se já foi processado (persistente entre restarts)
    const alreadyProcessed = await this.transcriptionService.existsByFilenameAndClient(
      item.name,
      client.id,
    );
    if (alreadyProcessed) {
      this.seenFileIds.add(item.id);
      return;
    }

    this.logger.log(`Novo arquivo detectado no Teams: ${item.name} — ${client.name}`);

    // Download + extração de texto
    const buffer = await this.graph.getBuffer(
      `/sites/${this.siteId}/drives/${this.driveId}/items/${item.id}/content`,
    );

    const ext = item.name.split('.').pop()?.toLowerCase();
    let content: string;
    if (ext === 'txt') {
      content = buffer.toString('utf-8').trim();
    } else {
      const parsed = await mammoth.extractRawText({ buffer });
      content = parsed.value.trim();
    }

    // leadId vem do prefixo do nome do arquivo: "12345_reuniao.docx" → "12345"
    const nameWithoutExt = item.name.replace(/\.[^.]+$/, '');
    const leadId = nameWithoutExt.split('_')[0];

    const transcription = await this.transcriptionService.create({
      clientId: client.id,
      leadId,
      type,
      content,
      originalFilename: item.name,
    });

    this.seenFileIds.add(item.id);

    await this.notificationService.create(
      NotificationType.TRANSCRIPTION_RECEIVED,
      'Transcrição detectada no Teams',
      `"${item.name}" detectado em /${subfolderName} — Lead #${leadId}`,
      { transcriptionId: transcription.id, clientSlug, leadId },
    );

    this.analysisService
      .analyze(transcription.id)
      .then(async (analysis) => {
        await this.notificationService.create(
          NotificationType.ANALYSIS_COMPLETED,
          'Análise concluída',
          `"${item.name}" analisado — ${client.name} Lead #${leadId} — Nota: ${analysis.score ?? '—'}`,
          { transcriptionId: transcription.id, analysisId: analysis.id, clientSlug },
        );
      })
      .catch(async (err) => {
        this.logger.error(`Erro na análise de "${item.name}": ${(err as Error).message}`);
        await this.notificationService.create(
          NotificationType.ANALYSIS_ERROR,
          'Erro na análise',
          `Falha ao analisar "${item.name}": ${(err as Error).message}`,
          { transcriptionId: transcription.id, clientSlug },
        );
      });
  }
}
