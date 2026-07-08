import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Transcription } from '@modules/transcription/entities/transcription.entity';
import { TranscriptionStatus } from '@modules/transcription/enums/transcription-status.enum';
import { NotificationService } from '@modules/notification/notification.service';
import { NotificationType } from '@modules/notification/enums/notification-type.enum';

const SLA_HOURS = 1;

@Injectable()
export class SlaMonitorService {
  private readonly logger = new Logger(SlaMonitorService.name);

  constructor(
    @InjectRepository(Transcription)
    private readonly transcriptionRepo: Repository<Transcription>,
    private readonly notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async checkSlaBreaches() {
    this.logger.log('Verificando SLA de transcrições...');

    const threshold = new Date(Date.now() - SLA_HOURS * 60 * 60 * 1000);

    const stuckTranscriptions = await this.transcriptionRepo.find({
      where: {
        status: TranscriptionStatus.PENDING,
        createdAt: LessThan(threshold),
      },
      relations: ['client'],
    });

    for (const t of stuckTranscriptions) {
      const alreadyNotified = await this.notificationService
        .findAll()
        .then((notifs) =>
          notifs.some(
            (n) =>
              n.type === NotificationType.SLA_BREACH &&
              (n.metadata as any)?.transcriptionId === t.id,
          ),
        );

      if (alreadyNotified) continue;

      await this.notificationService.create(
        NotificationType.SLA_BREACH,
        'SLA estourado — transcrição sem análise',
        `Lead #${t.leadId} (${t.client?.name ?? t.client?.slug ?? 'cliente'}) está há mais de ${SLA_HOURS}h sem ser analisada.`,
        { transcriptionId: t.id, clientSlug: t.client?.slug, leadId: t.leadId },
      );

      this.logger.warn(`SLA breach: transcrição ${t.id} — Lead #${t.leadId}`);
    }

    // TODO (Bitrix24): comparar reuniões agendadas no calendário Bitrix
    // com transcrições recebidas no dia. Integração disponível após conexão com MCP.
  }
}
