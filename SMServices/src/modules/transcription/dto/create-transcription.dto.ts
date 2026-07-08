import { IsString, IsNotEmpty, IsEnum, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TranscriptionType } from '../enums/transcription-type.enum';

export class CreateTranscriptionDto {
  @ApiProperty({ example: '12345', description: 'ID do lead no Bitrix24 (vem do nome do arquivo)' })
  @IsString()
  @IsNotEmpty()
  leadId: string;

  @ApiProperty({ example: 'uuid-do-cliente', description: 'ID do cliente (UUID)' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ enum: TranscriptionType, example: TranscriptionType.MEETING, description: 'Tipo da transcrição' })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;

  @ApiProperty({ example: 'Olá, meu nome é João...', description: 'Conteúdo bruto da transcrição' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ example: 'João Silva', description: 'Nome do SDR responsável' })
  @IsOptional()
  @IsString()
  sdrName?: string;

  @ApiPropertyOptional({ example: 'reuniao_cirion_48291.docx', description: 'Nome do arquivo original' })
  @IsOptional()
  @IsString()
  originalFilename?: string;
}
