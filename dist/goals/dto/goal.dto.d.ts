export declare class CreateGoalDto {
    goalType: 'daily' | 'weekly' | 'monthly' | 'custom';
    targetType: string;
    targetValue: number;
    startDate?: Date;
    endDate?: Date;
}
export declare class UpdateGoalProgressDto {
    goalId: number;
    increment: number;
}
export declare class GoalResponseDto {
    goalId: number;
    goalType: string;
    targetType: string;
    targetValue: number;
    currentValue: number;
    progress: number;
    isCompleted: boolean;
    isExpiringSoon: boolean;
    daysRemaining: number;
    startDate: Date;
    endDate: Date;
    completedAt?: Date;
}
