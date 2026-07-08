import { IsString, IsNotEmpty, IsEnum, IsUUID, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

export class CreatePromptDto {
  @ApiPropertyOptional({ example: 'uuid-do-cliente', description: 'ID do cliente ao qual o prompt pertence (opcional para prompt global)' })
  @IsUUID()
  @IsOptional()
  clientId?: string;

  @ApiProperty({ enum: TranscriptionType, example: TranscriptionType.MEETING, description: 'Tipo de transcrição que este prompt analisa' })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;

  @ApiProperty({ example: 'Você é um especialista em vendas...', description: 'Conteúdo do prompt enviado ao Claude' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ example: true, description: 'Se o prompt está ativo (padrão: true)' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
