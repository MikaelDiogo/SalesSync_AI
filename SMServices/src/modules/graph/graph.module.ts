import { Module } from '@nestjs/common';
import { GraphService } from './graph.service';
import { GraphController } from './graph.controller';
import { TeamsMonitorService } from './teams-monitor.service';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AnalysisModule } from '@modules/analysis/analysis.module';
import { ClientModule } from '@modules/client/client.module';
import { NotificationModule } from '@modules/notification/notification.module';

@Module({
  imports: [TranscriptionModule, AnalysisModule, ClientModule, NotificationModule],
  controllers: [GraphController],
  providers: [GraphService, TeamsMonitorService],
  exports: [GraphService],
})
export class GraphModule {}
