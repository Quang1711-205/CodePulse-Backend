import { Repository } from 'typeorm';
import { UserGoal } from 'src/entities/user-goal.entity';
import { CreateGoalDto, GoalResponseDto } from './dto/goal.dto';
export declare class GoalsService {
    private readonly goalRepo;
    constructor(goalRepo: Repository<UserGoal>);
    createDefaultDailyGoals(userId: number): Promise<void>;
    getActiveGoals(userId: number): Promise<GoalResponseDto[]>;
    createGoal(userId: number, dto: CreateGoalDto): Promise<UserGoal>;
    updateGoalProgress(userId: number, targetType: string, increment?: number): Promise<void>;
    deactivateExpiredGoals(userId: number): Promise<void>;
    getGoalStatistics(userId: number): Promise<{
        totalGoals: number;
        completedGoals: number;
        completionRate: number;
        dailyCompletionRate: number;
    }>;
    private mapToResponseDto;
}
