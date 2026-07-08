import { IsString, IsNotEmpty, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TranscriptionType } from '../enums/transcription-type.enum';

export class UploadTranscriptionDto {
  @ApiProperty({ example: '12345', description: 'ID do lead no Bitrix24' })
  @IsString()
  @IsNotEmpty()
  leadId: string;

  @ApiProperty({ example: 'uuid-do-cliente', description: 'ID do cliente (UUID)' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ enum: TranscriptionType, example: TranscriptionType.MEETING, description: 'Tipo da transcrição' })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;
}
