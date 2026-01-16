import { User } from './user.entity';
export declare class UserGoal {
    goalId: number;
    userId: number;
    goalType: 'daily' | 'weekly' | 'monthly' | 'custom';
    targetType: string;
    targetValue: number;
    currentValue: number;
    isCompleted: boolean;
    isActive: boolean;
    startDate: Date;
    endDate: Date;
    completedAt: Date;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
