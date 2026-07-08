import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SlaMonitorService } from './sla-monitor.service';
import { Transcription } from '@modules/transcription/entities/transcription.entity';
import { NotificationModule } from '@modules/notification/notification.module';

@Module({
  imports: [TypeOrmModule.forFeature([Transcription]), NotificationModule],
  providers: [SlaMonitorService],
})
export class SlaMonitorModule {}
