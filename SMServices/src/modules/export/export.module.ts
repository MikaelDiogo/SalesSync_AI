import { Module } from '@nestjs/common';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';
import { AnalysisModule } from '@modules/analysis/analysis.module';
import { ClientModule } from '@modules/client/client.module';

@Module({
  imports: [AnalysisModule, ClientModule],
  providers: [ExportService],
  controllers: [ExportController],
})
export class ExportModule {}
