import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database.config';
import { ClientModule } from '@modules/client/client.module';
import { PromptModule } from '@modules/prompt/prompt.module';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AnalysisModule } from '@modules/analysis/analysis.module';
import { ExportModule } from '@modules/export/export.module';
import { BotModule } from '@modules/bot/bot.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getOrThrow('database'),
    }),
    ClientModule,
    PromptModule,
    TranscriptionModule,
    AnalysisModule,
    ExportModule,
    BotModule,
  ],
})
export class AppModule {}
