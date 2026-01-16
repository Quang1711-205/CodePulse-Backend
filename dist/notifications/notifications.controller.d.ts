import { NotificationService } from './notifications.service';
import { MarkAsReadDto, NotificationQueryDto } from 'src/notifications/dto/create-notification.dto';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    getNotifications(req: any, query: NotificationQueryDto): Promise<{
        data: import("../entities/notification.entity").Notification[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUnreadCount(req: any): Promise<{
        count: number;
    }>;
    markAsRead(req: any, dto: MarkAsReadDto): Promise<{
        success: boolean;
    }>;
    markAllAsRead(req: any): Promise<{
        success: boolean;
    }>;
    deleteNotification(req: any, notificationId: number): Promise<{
        success: boolean;
    }>;
    deleteAllRead(req: any): Promise<{
        success: boolean;
    }>;
}
