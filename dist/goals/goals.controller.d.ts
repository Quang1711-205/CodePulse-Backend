import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/goal.dto';
export declare class GoalsController {
    private readonly goalsService;
    constructor(goalsService: GoalsService);
    getActiveGoals(req: any): Promise<import("./dto/goal.dto").GoalResponseDto[]>;
    createGoal(req: any, dto: CreateGoalDto): Promise<import("../entities/user-goal.entity").UserGoal>;
    getStatistics(req: any): Promise<{
        totalGoals: number;
        completedGoals: number;
        completionRate: number;
        dailyCompletionRate: number;
    }>;
    initializeDailyGoals(req: any): Promise<{
        success: boolean;
    }>;
}
