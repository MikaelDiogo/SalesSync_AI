import { IsString, IsNotEmpty, IsEnum, IsUrl, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

export class CreateBotDto {
  @ApiProperty({ example: 'https://teams.microsoft.com/l/meetup-join/...', description: 'URL da reunião (Google Meet, Zoom ou Teams)' })
  @IsUrl({ require_tld: true, require_protocol: true })
  meetingUrl: string;

  @ApiProperty({ example: '12345', description: 'ID do lead no Bitrix24' })
  @IsString()
  @IsNotEmpty()
  leadId: string;

  @ApiProperty({ example: 'cirion', description: 'ID ou slug do cliente' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ enum: TranscriptionType, example: TranscriptionType.MEETING })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;

  @ApiPropertyOptional({ example: 'João Silva', description: 'Nome do SDR responsável' })
  @IsOptional()
  @IsString()
  sdrName?: string;
}
