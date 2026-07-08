import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({ example: 'cirion', description: 'Identificador único do cliente (slug URL-friendly)' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, { message: 'slug deve conter apenas letras minúsculas, números e hífens' })
  slug: string;

  @ApiProperty({ example: 'Cirion Technologies', description: 'Nome de exibição do cliente' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
