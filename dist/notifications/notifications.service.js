"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("../entities/notification.entity");
let NotificationService = class NotificationService {
    constructor(notificationRepo) {
        this.notificationRepo = notificationRepo;
    }
    async create(dto) {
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
    async createBulk(dtos) {
        const notifications = dtos.map((dto) => this.notificationRepo.create({
            userId: dto.userId,
            type: dto.type,
            title: dto.title,
            message: dto.message,
            priority: dto.priority || 'medium',
            actionUrl: dto.actionUrl,
            metadata: dto.metadata,
        }));
        return this.notificationRepo.save(notifications);
    }
    async getNotifications(userId, query) {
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
    async getUnreadCount(userId) {
        return this.notificationRepo.count({
            where: { userId, isRead: false },
        });
    }
    async markAsRead(userId, dto) {
        await this.notificationRepo
            .createQueryBuilder()
            .update()
            .set({ isRead: true, readAt: new Date() })
            .where('user_id = :userId', { userId })
            .andWhere('notification_id IN (:...ids)', { ids: dto.notificationIds })
            .execute();
    }
    async markAllAsRead(userId) {
        await this.notificationRepo
            .createQueryBuilder()
            .update()
            .set({ isRead: true, readAt: new Date() })
            .where('user_id = :userId', { userId })
            .andWhere('is_read = false')
            .execute();
    }
    async delete(userId, notificationId) {
        await this.notificationRepo.delete({ notificationId, userId });
    }
    async deleteAllRead(userId) {
        await this.notificationRepo.delete({ userId, isRead: true });
    }
    async notifyBadgeEarned(userId, badgeName, badgeId) {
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
    async notifyChallengeCompleted(userId, challengeName, xpReward) {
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
    async notifyStreakBreaking(userId, currentStreak) {
        return this.create({
            userId,
            type: 'reminder',
            title: '🔥 Giữ vững chuỗi học tập!',
            message: `Bạn đang có ${currentStreak} ngày học liên tiếp. Đừng để mất streak nhé!`,
            priority: 'medium',
            actionUrl: `/dashboard`,
        });
    }
    async notifyLessonCompleted(userId, lessonTitle, xpEarned) {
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
    async notifyNewChallenge(userId, challengeName, challengeId) {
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
    async notifyRankUp(userId, oldRank, newRank) {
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
    async notifyCommentReply(userId, commenterName, exerciseId) {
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
    async notifySystemMaintenance(userIds, message, scheduledTime) {
        const notifications = userIds.map((userId) => ({
            userId,
            type: 'system',
            title: '⚠️ Thông báo bảo trì hệ thống',
            message,
            priority: 'high',
            metadata: { scheduledTime },
        }));
        return this.createBulk(notifications);
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationService);
//# sourceMappingURL=notifications.service.js.map