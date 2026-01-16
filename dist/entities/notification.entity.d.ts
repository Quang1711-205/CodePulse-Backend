import { User } from './user.entity';
export declare class Notification {
    notificationId: number;
    userId: number;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    priority: 'low' | 'medium' | 'high';
    actionUrl: string;
    metadata: Record<string, any>;
    createdAt: Date;
    readAt: Date;
    user: User;
}
