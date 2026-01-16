import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { UserGoal } from 'src/entities/user-goal.entity';
import { CreateGoalDto, UpdateGoalProgressDto, GoalResponseDto } from './dto/goal.dto';

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(UserGoal)
    private readonly goalRepo: Repository<UserGoal>,
  ) {}

  // =====================================================
  // CREATE DEFAULT DAILY GOALS
  // =====================================================
  async createDefaultDailyGoals(userId: number): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const defaultGoals = [
      {
        userId,
        goalType: 'daily' as const,
        targetType: 'xp',
        targetValue: 50,
        startDate: today,
        endDate: tomorrow,
      },
      {
        userId,
        goalType: 'daily' as const,
        targetType: 'exercises',
        targetValue: 3,
        startDate: today,
        endDate: tomorrow,
      },
      {
        userId,
        goalType: 'daily' as const,
        targetType: 'lessons',
        targetValue: 1,
        startDate: today,
        endDate: tomorrow,
      },
    ];

    // Check if goals already exist
    const existingGoals = await this.goalRepo.count({
      where: {
        userId,
        startDate: today,
        isActive: true,
      },
    });

    if (existingGoals === 0) {
      await this.goalRepo.save(defaultGoals);
    }
  }

  // =====================================================
  // GET ACTIVE GOALS
  // =====================================================
  async getActiveGoals(userId: number): Promise<GoalResponseDto[]> {
    const now = new Date();
    const goals = await this.goalRepo.find({
      where: {
        userId,
        isActive: true,
        startDate: LessThanOrEqual(now),
        endDate: MoreThanOrEqual(now),
      },
      order: { goalType: 'ASC', createdAt: 'ASC' },
    });

    return goals.map((goal) => this.mapToResponseDto(goal));
  }

  // =====================================================
  // CREATE CUSTOM GOAL
  // =====================================================
  async createGoal(userId: number, dto: CreateGoalDto): Promise<UserGoal> {
    const startDate = dto.startDate || new Date();
    let endDate = dto.endDate;

    if (!endDate) {
      endDate = new Date(startDate);
      if (dto.goalType === 'daily') {
        endDate.setDate(endDate.getDate() + 1);
      } else if (dto.goalType === 'weekly') {
        endDate.setDate(endDate.getDate() + 7);
      } else if (dto.goalType === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      }
    }

    const goal = this.goalRepo.create({
      userId,
      goalType: dto.goalType,
      targetType: dto.targetType,
      targetValue: dto.targetValue,
      startDate,
      endDate,
    });

    return this.goalRepo.save(goal);
  }

  // =====================================================
  // UPDATE GOAL PROGRESS
  // =====================================================
  async updateGoalProgress(userId: number, targetType: string, increment = 1): Promise<void> {
    const now = new Date();
    const goals = await this.goalRepo.find({
      where: {
        userId,
        targetType,
        isActive: true,
        isCompleted: false,
        startDate: LessThanOrEqual(now),
        endDate: MoreThanOrEqual(now),
      },
    });

    for (const goal of goals) {
      goal.currentValue += increment;
      
      if (goal.currentValue >= goal.targetValue) {
        goal.isCompleted = true;
        goal.completedAt = new Date();
      }

      await this.goalRepo.save(goal);
    }
  }

  // =====================================================
  // DEACTIVATE EXPIRED GOALS
  // =====================================================
  async deactivateExpiredGoals(userId: number): Promise<void> {
    const now = new Date();
    await this.goalRepo
      .createQueryBuilder()
      .update()
      .set({ isActive: false })
      .where('user_id = :userId', { userId })
      .andWhere('end_date < :now', { now })
      .andWhere('is_active = true')
      .execute();
  }

  // =====================================================
  // GET GOAL STATISTICS
  // =====================================================
  async getGoalStatistics(userId: number) {
    const totalGoals = await this.goalRepo.count({ where: { userId } });
    const completedGoals = await this.goalRepo.count({
      where: { userId, isCompleted: true },
    });

    const dailyCompletionRate = await this.goalRepo
      .createQueryBuilder('g')
      .where('g.user_id = :userId', { userId })
      .andWhere('g.goal_type = :type', { type: 'daily' })
      .select('AVG(CASE WHEN g.is_completed THEN 100 ELSE 0 END)', 'rate')
      .getRawOne();

    return {
      totalGoals,
      completedGoals,
      completionRate: totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0,
      dailyCompletionRate: parseFloat(dailyCompletionRate?.rate) || 0,
    };
  }

  // =====================================================
  // HELPER METHODS
  // =====================================================
  private mapToResponseDto(goal: UserGoal): GoalResponseDto {
    const progress = Math.min((goal.currentValue / goal.targetValue) * 100, 100);
    const now = new Date();
    const daysRemaining = Math.ceil(
      (goal.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    const isExpiringSoon = daysRemaining <= 1 && !goal.isCompleted;

    return {
      goalId: goal.goalId,
      goalType: goal.goalType,
      targetType: goal.targetType,
      targetValue: goal.targetValue,
      currentValue: goal.currentValue,
      progress,
      isCompleted: goal.isCompleted,
      isExpiringSoon,
      daysRemaining: Math.max(daysRemaining, 0),
      startDate: goal.startDate,
      endDate: goal.endDate,
      completedAt: goal.completedAt,
    };
  }
}