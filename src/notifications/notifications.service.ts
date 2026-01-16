import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from 'src/entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationQueryDto } from './dto/create-notification.dto';
import { MarkAsReadDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  // Tạo notification mới
  async create(dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepo.create({
      userId: dto.userId,
      type: dto.type,
      title: dto.title,
      message: dto.message,
      priority: dto.priority || 'medium',
      actionUrl: dto.actionUrl,
      metadata: dto.metadata,
    });

    return this.notificationRepo.save(notification);
  }

  // Tạo nhiều notifications cùng lúc
  async createBulk(dtos: CreateNotificationDto[]): Promise<Notification[]> {
    const notifications = dtos.map((dto) =>
      this.notificationRepo.create({
        userId: dto.userId,
        type: dto.type,
        title: dto.title,
        message: dto.message,
        priority: dto.priority || 'medium',
        actionUrl: dto.actionUrl,
        metadata: dto.metadata,
      }),
    );

    return this.notificationRepo.save(notifications);
  }

  // Lấy danh sách notifications
  async getNotifications(userId: number, query: NotificationQueryDto) {
    const qb = this.notificationRepo
      .createQueryBuilder('n')
      .where('n.user_id = :userId', { userId });

    if (query.type) {
      qb.andWhere('n.type = :type', { type: query.type });
    }

    if (query.isRead !== undefined) {
      qb.andWhere('n.is_read = :isRead', { isRead: query.isRead });
    }

    const total = await qb.getCount();

    const notifications = await qb
      .orderBy('n.created_at', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getMany();

    return {
      data: notifications,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  // Đếm unread notifications
  async getUnreadCount(userId: number): Promise<number> {
    return this.notificationRepo.count({
      where: { userId, isRead: false },
    });
  }

  // Đánh dấu đã đọc
  async markAsRead(userId: number, dto: MarkAsReadDto): Promise<void> {
    await this.notificationRepo
      .createQueryBuilder()
      .update()
      .set({ isRead: true, readAt: new Date() })
      .where('user_id = :userId', { userId })
      .andWhere('notification_id IN (:...ids)', { ids: dto.notificationIds })
      .execute();
  }

  // Đánh dấu tất cả đã đọc
  async markAllAsRead(userId: number): Promise<void> {
    await this.notificationRepo
      .createQueryBuilder()
      .update()
      .set({ isRead: true, readAt: new Date() })
      .where('user_id = :userId', { userId })
      .andWhere('is_read = false')
      .execute();
  }

  // Xóa notification
  async delete(userId: number, notificationId: number): Promise<void> {
    await this.notificationRepo.delete({ notificationId, userId });
  }

  // Xóa tất cả notifications đã đọc
  async deleteAllRead(userId: number): Promise<void> {
    await this.notificationRepo.delete({ userId, isRead: true });
  }

  // =====================================================
  // HELPER METHODS - TẠO NOTIFICATIONS TỰ ĐỘNG
  // =====================================================

  async notifyBadgeEarned(userId: number, badgeName: string, badgeId: number) {
    return this.create({
      userId,
      type: 'achievement',
      title: '🏆 Huy hiệu mới!',
      message: `Chúc mừng! Bạn đã nhận được huy hiệu "${badgeName}"`,
      priority: 'high',
      actionUrl: `/profile/badges`,
      metadata: { badgeId },
    });
  }

  async notifyChallengeCompleted(userId: number, challengeName: string, xpReward: number) {
    return this.create({
      userId,
      type: 'challenge',
      title: '✅ Hoàn thành thử thách!',
      message: `Bạn đã hoàn thành "${challengeName}" và nhận được ${xpReward} XP`,
      priority: 'medium',
      actionUrl: `/challenges`,
      metadata: { challengeName, xpReward },
    });
  }

  async notifyStreakBreaking(userId: number, currentStreak: number) {
    return this.create({
      userId,
      type: 'reminder',
      title: '🔥 Giữ vững chuỗi học tập!',
      message: `Bạn đang có ${currentStreak} ngày học liên tiếp. Đừng để mất streak nhé!`,
      priority: 'medium',
      actionUrl: `/dashboard`,
    });
  }

  async notifyLessonCompleted(userId: number, lessonTitle: string, xpEarned: number) {
    return this.create({
      userId,
      type: 'achievement',
      title: '📚 Hoàn thành bài học!',
      message: `Bạn đã hoàn thành "${lessonTitle}" (+${xpEarned} XP)`,
      priority: 'low',
      actionUrl: `/lessons`,
      metadata: { lessonTitle, xpEarned },
    });
  }

  async notifyNewChallenge(userId: number, challengeName: string, challengeId: number) {
    return this.create({
      userId,
      type: 'challenge',
      title: '🎯 Thử thách mới!',
      message: `Thử thách "${challengeName}" đã được mở khóa. Bạn có muốn thử sức?`,
      priority: 'medium',
      actionUrl: `/challenges/${challengeId}`,
      metadata: { challengeId },
    });
  }

  async notifyRankUp(userId: number, oldRank: number, newRank: number) {
    return this.create({
      userId,
      type: 'achievement',
      title: '📈 Thăng hạng!',
      message: `Bạn đã thăng từ #${oldRank} lên #${newRank} trên bảng xếp hạng!`,
      priority: 'high',
      actionUrl: `/leaderboard`,
      metadata: { oldRank, newRank },
    });
  }

  async notifyCommentReply(userId: number, commenterName: string, exerciseId: number) {
    return this.create({
      userId,
      type: 'social',
      title: '💬 Có người trả lời bình luận',
      message: `${commenterName} đã trả lời bình luận của bạn`,
      priority: 'low',
      actionUrl: `/exercises/${exerciseId}#comments`,
      metadata: { commenterName, exerciseId },
    });
  }

  async notifySystemMaintenance(userIds: number[], message: string, scheduledTime: Date) {
    const notifications = userIds.map((userId) => ({
      userId,
      type: 'system' as const,
      title: '⚠️ Thông báo bảo trì hệ thống',
      message,
      priority: 'high' as const,
      metadata: { scheduledTime },
    }));

    return this.createBulk(notifications);
  }
}