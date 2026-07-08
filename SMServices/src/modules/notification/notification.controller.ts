import { Controller, Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { NotificationService } from './notification.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly service: NotificationService) {}

  @Get()
  @ApiOperation({ summary: 'Lista todas as notificações' })
  findAll() {
    return this.service.findAll();
  }

  @Get('unread/count')
  @ApiOperation({ summary: 'Contagem de notificações não lidas' })
  countUnread() {
    return this.service.countUnread().then((count) => ({ count }));
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marca notificação como lida' })
  markAsRead(@Param('id') id: string) {
    return this.service.markAsRead(id);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Marca todas as notificações como lidas' })
  markAllAsRead() {
    return this.service.markAllAsRead();
  }
}
