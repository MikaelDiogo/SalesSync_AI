import { Module } from '@nestjs/common';
import { BotController } from './bot.controller';
import { BotService } from './bot.service';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AnalysisModule } from '@modules/analysis/analysis.module';

@Module({
  imports: [TranscriptionModule, AnalysisModule],
  controllers: [BotController],
  providers: [BotService],
})
export class BotModule {}
