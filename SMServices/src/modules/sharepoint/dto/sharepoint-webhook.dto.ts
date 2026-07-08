import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

export class SharepointWebhookDto {
  @ApiProperty({ description: 'Slug do cliente (cirion, ascenty, truechangebr, yellowipe)' })
  @IsString()
  clientSlug: string;

  @ApiProperty({ description: 'ID do deal no Bitrix24' })
  @IsString()
  leadId: string;

  @ApiProperty({ enum: TranscriptionType })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;

  @ApiProperty({ description: 'Nome do arquivo original' })
  @IsString()
  filename: string;

  @ApiProperty({ description: 'Conteúdo texto da transcrição' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Nome do SDR', required: false })
  @IsOptional()
  @IsString()
  sdrName?: string;

  @ApiProperty({ description: 'Data/hora em que a reunião ocorreu (ISO 8601)', required: false })
  @IsOptional()
  @IsString()
  meetingDate?: string;
}
