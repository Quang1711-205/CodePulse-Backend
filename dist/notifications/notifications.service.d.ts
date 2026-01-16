import { Repository } from 'typeorm';
import { Notification } from 'src/entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationQueryDto } from './dto/create-notification.dto';
import { MarkAsReadDto } from './dto/create-notification.dto';
export declare class NotificationService {
    private readonly notificationRepo;
    constructor(notificationRepo: Repository<Notification>);
    create(dto: CreateNotificationDto): Promise<Notification>;
    createBulk(dtos: CreateNotificationDto[]): Promise<Notification[]>;
    getNotifications(userId: number, query: NotificationQueryDto): Promise<{
        data: Notification[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUnreadCount(userId: number): Promise<number>;
    markAsRead(userId: number, dto: MarkAsReadDto): Promise<void>;
    markAllAsRead(userId: number): Promise<void>;
    delete(userId: number, notificationId: number): Promise<void>;
    deleteAllRead(userId: number): Promise<void>;
    notifyBadgeEarned(userId: number, badgeName: string, badgeId: number): Promise<Notification>;
    notifyChallengeCompleted(userId: number, challengeName: string, xpReward: number): Promise<Notification>;
    notifyStreakBreaking(userId: number, currentStreak: number): Promise<Notification>;
    notifyLessonCompleted(userId: number, lessonTitle: string, xpEarned: number): Promise<Notification>;
    notifyNewChallenge(userId: number, challengeName: string, challengeId: number): Promise<Notification>;
    notifyRankUp(userId: number, oldRank: number, newRank: number): Promise<Notification>;
    notifyCommentReply(userId: number, commenterName: string, exerciseId: number): Promise<Notification>;
    notifySystemMaintenance(userIds: number[], message: string, scheduledTime: Date): Promise<Notification[]>;
}
