import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UploadedFile,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { TranscriptionService } from './transcription.service';
import { CreateTranscriptionDto } from './dto/create-transcription.dto';
import { UploadTranscriptionDto } from './dto/upload-transcription.dto';

@ApiTags('Transcrições')
@Controller('transcriptions')
export class TranscriptionController {
  constructor(private readonly transcriptionService: TranscriptionService) {}

  @ApiOperation({ summary: 'Cria uma transcrição via texto' })
  @ApiResponse({ status: 201, description: 'Transcrição criada com sucesso' })
  @Post()
  create(@Body() dto: CreateTranscriptionDto) {
    return this.transcriptionService.create(dto);
  }

  @ApiOperation({ summary: 'Faz upload de arquivo de transcrição (.txt ou .docx)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: 'Arquivo .txt ou .docx da transcrição' },
        leadId: { type: 'string', example: '12345' },
        clientId: { type: 'string', format: 'uuid' },
        type: { type: 'string', enum: ['SCHEDULING', 'MEETING'] },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Arquivo processado e transcrição criada' })
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Body() dto: UploadTranscriptionDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.transcriptionService.createFromUpload(dto, file);
  }

  @ApiOperation({ summary: 'Lista todas as transcrições' })
  @ApiResponse({ status: 200, description: 'Lista de transcrições' })
  @Get()
  findAll() {
    return this.transcriptionService.findAll();
  }

  @ApiOperation({ summary: 'Busca uma transcrição pelo ID' })
  @ApiParam({ name: 'id', description: 'UUID da transcrição' })
  @ApiResponse({ status: 200, description: 'Transcrição encontrada' })
  @ApiResponse({ status: 404, description: 'Transcrição não encontrada' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.transcriptionService.findOne(id);
  }

  @ApiOperation({ summary: 'Remove uma transcrição' })
  @ApiParam({ name: 'id', description: 'UUID da transcrição' })
  @ApiResponse({ status: 204, description: 'Transcrição removida' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.transcriptionService.remove(id);
  }
}
