export class CreateNotificationDto {
  userId: number;
  type: 'achievement' | 'challenge' | 'reminder' | 'system' | 'social';
  title: string;
  message: string;
  priority?: 'low' | 'medium' | 'high';
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export class MarkAsReadDto {
  notificationIds: number[];
}

export class NotificationQueryDto {
  page?: number = 1;
  limit?: number = 20;
  type?: string;
  isRead?: boolean;
}
