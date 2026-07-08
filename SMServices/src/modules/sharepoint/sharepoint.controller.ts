import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SharepointService } from './sharepoint.service';
import { SharepointWebhookDto } from './dto/sharepoint-webhook.dto';

@ApiTags('sharepoint')
@Controller('sharepoint')
export class SharepointController {
  constructor(private readonly service: SharepointService) {}

  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Recebe transcrição via webhook do Power Automate' })
  handleWebhook(@Body() dto: SharepointWebhookDto) {
    return this.service.handleWebhook(dto);
  }
}
