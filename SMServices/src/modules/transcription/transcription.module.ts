import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transcription } from './entities/transcription.entity';
import { TranscriptionService } from './transcription.service';
import { TranscriptionController } from './transcription.controller';
import { ClientModule } from '@modules/client/client.module';

@Module({
  imports: [TypeOrmModule.forFeature([Transcription]), ClientModule],
  providers: [TranscriptionService],
  controllers: [TranscriptionController],
  exports: [TranscriptionService],
})
export class TranscriptionModule {}
