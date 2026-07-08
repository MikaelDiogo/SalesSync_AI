import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Analysis } from './entities/analysis.entity';
import { AnalysisService } from './analysis.service';
import { AnalysisController } from './analysis.controller';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { PromptModule } from '@modules/prompt/prompt.module';
import { AiModule } from '@modules/ai/ai.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Analysis]),
    TranscriptionModule,
    PromptModule,
    AiModule,
  ],
  providers: [AnalysisService],
  controllers: [AnalysisController],
  exports: [AnalysisService],
})
export class AnalysisModule {}
