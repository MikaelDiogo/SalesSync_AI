import { Module } from '@nestjs/common';
import { SharepointController } from './sharepoint.controller';
import { SharepointService } from './sharepoint.service';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AnalysisModule } from '@modules/analysis/analysis.module';
import { ClientModule } from '@modules/client/client.module';
import { NotificationModule } from '@modules/notification/notification.module';

@Module({
  imports: [TranscriptionModule, AnalysisModule, ClientModule, NotificationModule],
  controllers: [SharepointController],
  providers: [SharepointService],
})
export class SharepointModule {}
