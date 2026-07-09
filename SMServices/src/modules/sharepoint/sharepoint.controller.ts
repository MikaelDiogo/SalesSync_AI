import {
  Controller,
  Post,
  Body,
  HttpCode,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { SharepointService } from './sharepoint.service';
import { SharepointWebhookDto } from './dto/sharepoint-webhook.dto';
import { SharepointUploadDto } from './dto/sharepoint-upload.dto';

@ApiTags('sharepoint')
@Controller('sharepoint')
export class SharepointController {
  constructor(private readonly service: SharepointService) {}

  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Recebe transcrição via webhook do Power Automate (JSON)' })
  handleWebhook(@Body() dto: SharepointWebhookDto) {
    return this.service.handleWebhook(dto);
  }

  @Post('upload')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Recebe arquivo .txt ou .docx do Teams/SharePoint via Power Automate' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: 'Arquivo .txt ou .docx da transcrição' },
        clientSlug: { type: 'string', example: 'ascenty' },
        leadId: { type: 'string', example: '12345' },
        type: { type: 'string', enum: ['SCHEDULING', 'MEETING'] },
        sdrName: { type: 'string', required: [] },
        meetingDate: { type: 'string', required: [] },
      },
    },
  })
  handleUpload(
    @Body() dto: SharepointUploadDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.handleUpload(dto, file);
  }
}
