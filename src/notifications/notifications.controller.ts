import { Controller, Get, Post, Delete, Body, Query, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { NotificationService } from './notifications.service';
import { MarkAsReadDto, NotificationQueryDto } from 'src/notifications/dto/create-notification.dto';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async getNotifications(
    @Request() req,
    @Query() query: NotificationQueryDto,
  ) {
    const userId = req.user.userId;
    return this.notificationService.getNotifications(userId, query);
  }

  @Get('unread-count')
  async getUnreadCount(@Request() req) {
    const userId = req.user.userId;
    const count = await this.notificationService.getUnreadCount(userId);
    return { count };
  }

  @Post('mark-as-read')
  async markAsRead(@Request() req, @Body() dto: MarkAsReadDto) {
    const userId = req.user.userId;
    await this.notificationService.markAsRead(userId, dto);
    return { success: true };
  }

  @Post('mark-all-as-read')
  async markAllAsRead(@Request() req) {
    const userId = req.user.userId;
    await this.notificationService.markAllAsRead(userId);
    return { success: true };
  }

  @Delete(':id')
  async deleteNotification(
    @Request() req,
    @Param('id') notificationId: number,
  ) {
    const userId = req.user.userId;
    await this.notificationService.delete(userId, notificationId);
    return { success: true };
  }

  @Delete('read/all')
  async deleteAllRead(@Request() req) {
    const userId = req.user.userId;
    await this.notificationService.deleteAllRead(userId);
    return { success: true };
  }
}