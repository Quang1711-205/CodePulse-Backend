export declare class CreateNotificationDto {
    userId: number;
    type: 'achievement' | 'challenge' | 'reminder' | 'system' | 'social';
    title: string;
    message: string;
    priority?: 'low' | 'medium' | 'high';
    actionUrl?: string;
    metadata?: Record<string, any>;
}
export declare class MarkAsReadDto {
    notificationIds: number[];
}
export declare class NotificationQueryDto {
    page?: number;
    limit?: number;
    type?: string;
    isRead?: boolean;
}
