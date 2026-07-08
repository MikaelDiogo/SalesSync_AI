import { IsString, IsNotEmpty, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

export class RecoverBotDto {
  @ApiProperty({ example: 'uuid-do-cliente', description: 'ID do cliente (UUID)' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: '12345', description: 'ID do lead no Bitrix24' })
  @IsString()
  @IsNotEmpty()
  leadId: string;

  @ApiProperty({ enum: TranscriptionType, example: TranscriptionType.MEETING })
  @IsEnum(TranscriptionType)
  type: TranscriptionType;
}
