export class CreateGoalDto {
  goalType: 'daily' | 'weekly' | 'monthly' | 'custom';
  targetType: string;
  targetValue: number;
  startDate?: Date;
  endDate?: Date;
}

export class UpdateGoalProgressDto {
  goalId: number;
  increment: number;
}

export class GoalResponseDto {
  goalId: number;
  goalType: string;
  targetType: string;
  targetValue: number;
  currentValue: number;
  progress: number; // 0-100
  isCompleted: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number;
  startDate: Date;
  endDate: Date;
  completedAt?: Date;
}
