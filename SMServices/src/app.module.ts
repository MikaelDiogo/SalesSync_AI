import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import databaseConfig from './config/database.config';
import { ClientModule } from '@modules/client/client.module';
import { PromptModule } from '@modules/prompt/prompt.module';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AnalysisModule } from '@modules/analysis/analysis.module';
import { ExportModule } from '@modules/export/export.module';
import { NotificationModule } from '@modules/notification/notification.module';
import { SharepointModule } from '@modules/sharepoint/sharepoint.module';
import { SlaMonitorModule } from '@modules/sla-monitor/sla-monitor.module';
import { GraphModule } from '@modules/graph/graph.module';
import { BitrixModule } from '@modules/bitrix/bitrix.module';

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
    ScheduleModule.forRoot(),
    ClientModule,
    PromptModule,
    TranscriptionModule,
    AnalysisModule,
    ExportModule,
    NotificationModule,
    SharepointModule,
    SlaMonitorModule,
    GraphModule,
    BitrixModule,
  ],
})
export class AppModule {}
