import { Controller, Get, Param, ParseUUIDPipe, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportService } from './export.service';
import { ClientService } from '@modules/client/client.service';

@ApiTags('Exportação')
@Controller('export')
export class ExportController {
  constructor(
    private readonly exportService: ExportService,
    private readonly clientService: ClientService,
  ) {}

  // ─── Export por cliente (todas as reuniões) ──────────────────────────────

  @ApiOperation({ summary: 'Exporta todos os resultados de um cliente em Excel (.xlsx)' })
  @ApiParam({ name: 'clientId', description: 'UUID do cliente' })
  @ApiResponse({ status: 200, description: 'Arquivo Excel gerado' })
  @ApiResponse({ status: 404, description: 'Cliente não encontrado' })
  @Get('client/:clientId')
  async exportByClient(
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Res() res: Response,
  ) {
    const client = await this.clientService.findOne(clientId);
    const buffer = await this.exportService.generateExcel(clientId);
    const filename = `${client.slug}_resultados_${dateStamp()}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  // ─── Export por reunião: XLSX ────────────────────────────────────────────

  @ApiOperation({ summary: 'Exporta o resultado de uma reunião em Excel (.xlsx)' })
  @ApiParam({ name: 'analysisId', description: 'UUID da análise' })
  @ApiResponse({ status: 200, description: 'Arquivo XLSX gerado', content: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {} } })
  @ApiResponse({ status: 404, description: 'Análise não encontrada' })
  @Get('analysis/:analysisId/xlsx')
  async exportAnalysisXlsx(
    @Param('analysisId', ParseUUIDPipe) analysisId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.generateExcelForAnalysis(analysisId);
    const filename = `reuniao_${analysisId.slice(0, 8)}_${dateStamp()}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  // ─── Export por reunião: CSV ─────────────────────────────────────────────

  @ApiOperation({ summary: 'Exporta o resultado de uma reunião em CSV (.csv)' })
  @ApiParam({ name: 'analysisId', description: 'UUID da análise' })
  @ApiResponse({ status: 200, description: 'Arquivo CSV gerado', content: { 'text/csv': {} } })
  @ApiResponse({ status: 404, description: 'Análise não encontrada' })
  @Get('analysis/:analysisId/csv')
  async exportAnalysisCsv(
    @Param('analysisId', ParseUUIDPipe) analysisId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.generateCsvForAnalysis(analysisId);
    const filename = `reuniao_${analysisId.slice(0, 8)}_${dateStamp()}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  // ─── Export por reunião: PDF ─────────────────────────────────────────────

  @ApiOperation({ summary: 'Exporta o resultado de uma reunião em PDF (.pdf)' })
  @ApiParam({ name: 'analysisId', description: 'UUID da análise' })
  @ApiResponse({ status: 200, description: 'Arquivo PDF gerado', content: { 'application/pdf': {} } })
  @ApiResponse({ status: 404, description: 'Análise não encontrada' })
  @Get('analysis/:analysisId/pdf')
  async exportAnalysisPdf(
    @Param('analysisId', ParseUUIDPipe) analysisId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.generatePdfForAnalysis(analysisId);
    const filename = `reuniao_${analysisId.slice(0, 8)}_${dateStamp()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }
}

function dateStamp(): string {
  return new Date().toISOString().split('T')[0];
}
