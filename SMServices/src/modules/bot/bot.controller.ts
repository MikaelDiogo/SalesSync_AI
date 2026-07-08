import { Controller, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BotService } from './bot.service';
import { CreateBotDto } from './dto/create-bot.dto';
import { RecoverBotDto } from './dto/recover-bot.dto';

@ApiTags('Bot')
@Controller('bots')
export class BotController {
  constructor(private readonly botService: BotService) {}

  @ApiOperation({ summary: 'Envia o bot para entrar em uma reunião' })
  @ApiResponse({ status: 201, description: 'Bot criado e entrando na reunião' })
  @Post()
  createBot(@Body() dto: CreateBotDto) {
    return this.botService.createBot(dto);
  }

  @ApiOperation({ summary: 'Webhook chamado pelo Attendee ao fim da reunião' })
  @ApiResponse({ status: 200, description: 'Webhook recebido e processado' })
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  handleWebhook(@Body() payload: any) {
    return this.botService.handleWebhook(payload);
  }

  @ApiOperation({ summary: 'Recupera manualmente a transcrição de um bot já finalizado e dispara análise' })
  @ApiParam({ name: 'botId', description: 'ID do bot no Attendee' })
  @ApiResponse({ status: 200, description: 'Transcrição salva e análise iniciada' })
  @Post(':botId/recover')
  @HttpCode(HttpStatus.OK)
  recoverBot(@Param('botId') botId: string, @Body() dto: RecoverBotDto) {
    return this.botService.recoverBot(botId, dto);
  }
}
