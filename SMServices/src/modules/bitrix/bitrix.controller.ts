import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BitrixService } from './bitrix.service';

@ApiTags('bitrix')
@Controller('bitrix')
export class BitrixController {
  constructor(private readonly service: BitrixService) {}

  @Get('status')
  @ApiOperation({ summary: 'Verifica se a integração com Bitrix24 está configurada' })
  status() {
    return { configured: this.service.isConfigured };
  }

  @Get('deal/:leadId')
  @ApiOperation({ summary: 'Busca dados de um deal no Bitrix24 pelo Lead ID' })
  @ApiParam({ name: 'leadId', description: 'ID do deal no Bitrix24' })
  getDeal(@Param('leadId') leadId: string) {
    return this.service.getDeal(leadId);
  }

  @Get('deals')
  @ApiOperation({ summary: 'Busca múltiplos deals no Bitrix24' })
  @ApiQuery({ name: 'ids', description: 'IDs separados por vírgula', example: '123,456,789' })
  async getDeals(@Query('ids') ids: string) {
    const leadIds = ids.split(',').map((id) => id.trim()).filter(Boolean);
    return this.service.getDeals(leadIds);
  }
}
