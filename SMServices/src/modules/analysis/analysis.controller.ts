import {
  Controller,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AnalysisService } from './analysis.service';

@ApiTags('Análises')
@Controller('analyses')
export class AnalysisController {
  private readonly logger = new Logger(AnalysisController.name);

  constructor(private readonly analysisService: AnalysisService) {}

  @ApiOperation({ summary: 'Dispara análise de uma transcrição via Claude AI (assíncrono)' })
  @ApiParam({ name: 'transcriptionId', description: 'UUID da transcrição a ser analisada' })
  @ApiResponse({ status: 202, description: 'Análise iniciada em background' })
  @ApiResponse({ status: 404, description: 'Transcrição não encontrada' })
  @Post('transcription/:transcriptionId')
  @HttpCode(HttpStatus.ACCEPTED)
  analyze(@Param('transcriptionId', ParseUUIDPipe) transcriptionId: string) {
    this.analysisService.analyze(transcriptionId).catch((err) =>
      this.logger.error(`Erro na análise ${transcriptionId}: ${err.message}`),
    );
    return { accepted: true, transcriptionId, message: 'Análise iniciada. Consulte GET /api/analyses para acompanhar.' };
  }

  @ApiOperation({ summary: 'Lista todas as análises (ou filtra por cliente)' })
  @ApiQuery({ name: 'clientId', required: false, description: 'UUID do cliente para filtrar análises' })
  @ApiResponse({ status: 200, description: 'Lista de análises' })
  @Get()
  findAll(@Query('clientId') clientId?: string) {
    if (clientId) return this.analysisService.findByClient(clientId);
    return this.analysisService.findAll();
  }

  @ApiOperation({ summary: 'Busca uma análise pelo ID' })
  @ApiParam({ name: 'id', description: 'UUID da análise' })
  @ApiResponse({ status: 200, description: 'Análise encontrada' })
  @ApiResponse({ status: 404, description: 'Análise não encontrada' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.analysisService.findOne(id);
  }
}
