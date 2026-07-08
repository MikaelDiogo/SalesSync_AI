import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';
import { Analysis } from '@modules/analysis/entities/analysis.entity';
import { AnalysisService } from '@modules/analysis/analysis.service';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF1A3A6B' },
};
const HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: 'FFFFFFFF' },
  size: 11,
};

const PDF_COLORS = {
  primary: '#1A3A6B',
  light: '#EBF5FB',
  text: '#1C2833',
};

// Colunas para reunião — cada entrada lista variantes aceitas da chave no result
const MEETING_COLUMNS: Array<{ header: string; keys: string[]; width: number }> = [
  { header: 'Resumo', keys: ['Resumo', 'resumo'], width: 60 },
  { header: 'Mapeamento do Cenário e Necessidade', keys: ['Mapeamento do Cenário e Necessidade', 'Mapeamento', 'mapeamento_cenario', 'cenario'], width: 60 },
  { header: 'Nota da Reunião (com explicação)', keys: ['Nota da Reunião', 'Nota', 'nota'], width: 55 },
  { header: 'Critério BANT', keys: ['Critério BANT', 'BANT', 'bant', 'criterio_bant'], width: 50 },
  { header: 'Atuação do SDR', keys: ['Atuação do SDR', 'SDR', 'atuacao_sdr', 'sdr'], width: 45 },
  { header: 'Atuação do Executivo de Vendas', keys: ['Atuação do Executivo de Vendas', 'Executivo de Vendas', 'atuacao_executivo', 'executivo'], width: 50 },
  { header: 'Empresa e Participantes', keys: ['Empresa e Participantes', 'Empresa', 'empresa_participantes', 'empresa'], width: 45 },
  { header: 'Próximos Passos', keys: ['Próximos Passos', 'proximos_passos', 'Proximos Passos'], width: 50 },
  { header: 'Atuação do Executivo nas Próximas Atividades (DETALHADO)', keys: ['Atuação do Executivo nas Próximas Atividades', 'Atividades do Executivo', 'atuacao_executivo_atividades'], width: 60 },
];

const SCHEDULING_COLUMNS: Array<{ header: string; keys: string[]; width: number }> = [
  { header: 'SDR', keys: ['SDR', 'sdr'], width: 22 },
  { header: 'Resumo da interação', keys: ['Resumo', 'resumo'], width: 60 },
  { header: 'Nota (0–10)', keys: ['Nota', 'nota'], width: 14 },
  { header: 'BANT', keys: ['BANT', 'bant', 'Critério BANT'], width: 45 },
  { header: 'Contato (nome e cargo)', keys: ['Contato', 'contato'], width: 32 },
  { header: 'Observações/Recomendações', keys: ['Observações', 'observacoes', 'Recomendações'], width: 60 },
];

function resolveField(result: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = result[key];
    if (val !== undefined && val !== null && val !== '') {
      return typeof val === 'string' ? val : JSON.stringify(val);
    }
  }
  return '';
}

@Injectable()
export class ExportService {
  constructor(private readonly analysisService: AnalysisService) {}

  // ─── Export por cliente (todas as reuniões) ──────────────────────────────

  async generateExcel(clientId: string): Promise<ExcelJS.Buffer> {
    const analyses = await this.analysisService.findByClient(clientId);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Resultados');

    if (analyses.length === 0) {
      worksheet.addRow(['Nenhuma análise encontrada para este cliente.']);
      return workbook.xlsx.writeBuffer();
    }

    const isScheduling = analyses[0].transcription.type === TranscriptionType.SCHEDULING;
    const columns = isScheduling ? SCHEDULING_COLUMNS : MEETING_COLUMNS;
    this.buildSheet(worksheet, analyses, columns, true);

    return workbook.xlsx.writeBuffer();
  }

  // ─── Export por reunião: XLSX ────────────────────────────────────────────

  async generateExcelForAnalysis(analysisId: string): Promise<ExcelJS.Buffer> {
    const analysis = await this.analysisService.findOne(analysisId);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Resultado da Reunião');

    const isScheduling = analysis.transcription.type === TranscriptionType.SCHEDULING;
    const columns = isScheduling ? SCHEDULING_COLUMNS : MEETING_COLUMNS;
    this.buildSheet(worksheet, [analysis], columns, false);

    return workbook.xlsx.writeBuffer();
  }

  // ─── Export por reunião: CSV ─────────────────────────────────────────────

  async generateCsvForAnalysis(analysisId: string): Promise<Buffer> {
    const analysis = await this.analysisService.findOne(analysisId);
    const isScheduling = analysis.transcription.type === TranscriptionType.SCHEDULING;
    const columns = isScheduling ? SCHEDULING_COLUMNS : MEETING_COLUMNS;
    const result = analysis.result as Record<string, unknown>;

    const headerRow = columns.map((c) => c.header);
    const dataRow = columns.map((c) => resolveField(result, c.keys));

    const csv = [headerRow, dataRow]
      .map((row) => row.map((cell) => this.escapeCsv(cell)).join(','))
      .join('\r\n');

    return Buffer.concat([Buffer.from('﻿', 'utf8'), Buffer.from(csv, 'utf8')]);
  }

  // ─── Export por reunião: PDF ─────────────────────────────────────────────

  async generatePdfForAnalysis(analysisId: string): Promise<Buffer> {
    const analysis = await this.analysisService.findOne(analysisId);
    const isScheduling = analysis.transcription.type === TranscriptionType.SCHEDULING;
    const columns = isScheduling ? SCHEDULING_COLUMNS : MEETING_COLUMNS;

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 48, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      this.buildPdf(doc, analysis, columns);
      doc.end();
    });
  }

  // ─── Builder compartilhado XLSX ──────────────────────────────────────────

  private buildSheet(
    worksheet: ExcelJS.Worksheet,
    analyses: Analysis[],
    columns: typeof MEETING_COLUMNS,
    includeLeadId: boolean,
  ): void {
    const sheetCols: Partial<ExcelJS.Column>[] = [];
    if (includeLeadId) sheetCols.push({ header: 'Lead ID', key: 'lead_id', width: 14 });
    columns.forEach((c, i) => sheetCols.push({ header: c.header, key: `f${i}`, width: c.width }));
    worksheet.columns = sheetCols;

    this.styleHeader(worksheet);

    for (const analysis of analyses) {
      const result = analysis.result as Record<string, unknown>;
      const rowData: Record<string, string> = {};
      if (includeLeadId) rowData.lead_id = analysis.transcription.leadId;
      columns.forEach((c, i) => { rowData[`f${i}`] = resolveField(result, c.keys); });

      const row = worksheet.addRow(rowData);
      row.eachCell((cell) => {
        cell.alignment = { wrapText: true, vertical: 'top' };
      });
    }
  }

  // ─── Builder PDF ─────────────────────────────────────────────────────────

  private buildPdf(
    doc: PDFKit.PDFDocument,
    analysis: Analysis,
    columns: typeof MEETING_COLUMNS,
  ): void {
    const result = analysis.result as Record<string, unknown>;
    const leadId = analysis.transcription.leadId;
    const client = analysis.transcription.client?.name ?? '';
    const isScheduling = analysis.transcription.type === TranscriptionType.SCHEDULING;
    const titleLabel = isScheduling ? 'Relatório de Agendamento' : 'Relatório de Reunião';

    // Header azul
    doc.rect(0, 0, doc.page.width, 72).fill(PDF_COLORS.primary);
    doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold')
      .text(`${titleLabel} — ${client}`, 48, 22, { width: doc.page.width - 96 });
    doc.fillColor('#AECDE8').fontSize(10).font('Helvetica')
      .text(`Lead ID: ${leadId}  •  Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 48, 50);
    doc.fillColor(PDF_COLORS.text).moveDown(3);

    for (const col of columns) {
      const content = resolveField(result, col.keys);
      if (!content) continue;
      this.pdfSection(doc, col.header, content);
    }
  }

  private pdfSection(doc: PDFKit.PDFDocument, title: string, content: string): void {
    const pageBottom = doc.page.height - doc.page.margins.bottom;
    if (doc.y > pageBottom - 80) doc.addPage();

    doc.roundedRect(
      doc.page.margins.left, doc.y,
      doc.page.width - doc.page.margins.left - doc.page.margins.right, 22, 4,
    ).fill(PDF_COLORS.light);

    doc.fillColor(PDF_COLORS.primary).fontSize(11).font('Helvetica-Bold')
      .text(title, doc.page.margins.left + 8, doc.y - 17);

    doc.moveDown(0.4);

    doc.fillColor(PDF_COLORS.text).fontSize(10).font('Helvetica')
      .text(content, doc.page.margins.left, doc.y, {
        width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
        align: 'justify',
      });

    doc.moveDown(1.2);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private styleHeader(worksheet: ExcelJS.Worksheet): void {
    const headerRow = worksheet.getRow(1);
    headerRow.height = 20;
    headerRow.eachCell((cell) => {
      cell.fill = HEADER_FILL;
      cell.font = HEADER_FONT;
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
  }

  private escapeCsv(value: string): string {
    if (value.includes('"') || value.includes(',') || value.includes('\n') || value.includes('\r')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
