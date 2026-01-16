import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';

@Injectable()
export class AdminStatisticsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(LearningPath)
    private learningPathRepository: Repository<LearningPath>,
    @InjectRepository(Exercise)
    private exerciseRepository: Repository<Exercise>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepository: Repository<ExerciseSubmission>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepository: Repository<UserPathProgress>,
    @InjectRepository(XpTransaction)
    private xpTransactionRepository: Repository<XpTransaction>,
  ) {}

  async getOverviewStatistics() {
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const today = new Date(now.setHours(0, 0, 0, 0));

    const [
      totalUsers,
      newUsersLast30Days,
      activeUsersLast7Days,
      totalCourses,
      activeCourses,
      totalLessons,
      totalExercises,
      totalSubmissions,
      submissionsToday,
      averageCompletionRate,
    ] = await Promise.all([
      this.userRepository.count({ where: { is_active: true } }),
      this.userRepository.count({
        where: {
          is_active: true,
          created_at: Between(last30Days, now),
        },
      }),
      this.userRepository.count({
        where: {
          is_active: true,
          last_login: Between(last7Days, now),
        },
      }),
      this.learningPathRepository.count(),
      this.learningPathRepository.count({ where: { is_active: true } }),
      this.exerciseRepository
        .createQueryBuilder('exercise')
        .innerJoin('exercise.lesson', 'lesson')
        .where('lesson.is_active = :isActive', { isActive: true })
        .getCount(),
      this.exerciseRepository.count({ where: { is_active: true } }),
      this.submissionRepository.count(),
      this.submissionRepository.count({
        where: {
          submitted_at: Between(today, now),
        },
      }),
      this.pathProgressRepository
        .createQueryBuilder('progress')
        .select('AVG(progress.completion_percentage)', 'avg')
        .getRawOne(),
    ]);

    return {
      success: true,
      data: {
        users: {
          total: totalUsers,
          newLast30Days: newUsersLast30Days,
          activeLast7Days: activeUsersLast7Days,
          growthRate:
            totalUsers > 0 ? ((newUsersLast30Days / totalUsers) * 100).toFixed(2) : 0,
        },
        courses: {
          total: totalCourses,
          active: activeCourses,
          inactive: totalCourses - activeCourses,
        },
        content: {
          totalLessons,
          totalExercises,
        },
        engagement: {
          totalSubmissions,
          submissionsToday,
          averageCompletionRate: parseFloat(averageCompletionRate?.avg || 0).toFixed(2),
        },
      },
    };
  }

  async getUserStatistics(period: 'daily' | 'weekly' | 'monthly') {
    const now = new Date();
    let startDate: Date;
    let groupBy: string;

    switch (period) {
      case 'daily':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'DATE(created_at)';
        break;
      case 'weekly':
        startDate = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000);
        groupBy = 'YEARWEEK(created_at)';
        break;
      case 'monthly':
        startDate = new Date(now.getTime() - 12 * 30 * 24 * 60 * 60 * 1000);
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        break;
    }

    const registrations = await this.userRepository
      .createQueryBuilder('user')
      .select(groupBy, 'period')
      .addSelect('COUNT(*)', 'count')
      .where('user.created_at >= :startDate', { startDate })
      .groupBy('period')
      .orderBy('period', 'ASC')
      .getRawMany();

    const activeUsers = await this.userRepository
      .createQueryBuilder('user')
      .select(groupBy.replace('created_at', 'last_login'), 'period')
      .addSelect('COUNT(DISTINCT user.user_id)', 'count')
      .where('user.last_login >= :startDate', { startDate })
      .groupBy('period')
      .orderBy('period', 'ASC')
      .getRawMany();

    return {
      success: true,
      data: {
        period,
        registrations,
        activeUsers,
      },
    };
  }

  async getLearningStatistics() {
    const completedPaths = await this.pathProgressRepository.count({
      where: { is_completed: true },
    });

    const inProgressPaths = await this.pathProgressRepository.count({
      where: { is_completed: false },
    });

    const totalSubmissions = await this.submissionRepository.count();

    const acceptedSubmissions = await this.submissionRepository.count({
      where: { status: 'accepted' },
    });

    const exercisesByDifficulty = await this.exerciseRepository
      .createQueryBuilder('exercise')
      .select('exercise.difficulty', 'difficulty')
      .addSelect('COUNT(*)', 'count')
      .groupBy('exercise.difficulty')
      .getRawMany();

    const submissionsByDifficulty = await this.submissionRepository
      .createQueryBuilder('submission')
      .innerJoin('submission.exercise', 'exercise')
      .select('exercise.difficulty', 'difficulty')
      .addSelect('COUNT(*)', 'totalSubmissions')
      .addSelect(
        'SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)',
        'acceptedSubmissions',
      )
      .groupBy('exercise.difficulty')
      .getRawMany();

    return {
      success: true,
      data: {
        pathProgress: {
          completed: completedPaths,
          inProgress: inProgressPaths,
        },
        submissions: {
          total: totalSubmissions,
          accepted: acceptedSubmissions,
          acceptanceRate: totalSubmissions > 0 
            ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2) 
            : 0,
        },
        exercisesByDifficulty,
        submissionsByDifficulty: submissionsByDifficulty.map((item) => ({
          difficulty: item.difficulty,
          totalSubmissions: parseInt(item.totalSubmissions),
          acceptedSubmissions: parseInt(item.acceptedSubmissions),
          acceptanceRate: (
            (parseInt(item.acceptedSubmissions) / parseInt(item.totalSubmissions)) *
            100
          ).toFixed(2),
        })),
      },
    };
  }

  async getRevenueStatistics(startDate?: string, endDate?: string) {
    // This is a placeholder - implement based on your payment system
    return {
      success: true,
      data: {
        message: 'Revenue statistics would be implemented based on payment system',
        totalRevenue: 0,
        period: { startDate, endDate },
      },
    };
  }

  async getEngagementMetrics() {
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      dailyActiveUsers,
      weeklyActiveUsers,
      monthlyActiveUsers,
      avgSessionDuration,
      avgExercisesPerUser,
      totalXpEarned,
    ] = await Promise.all([
      this.userRepository.count({
        where: {
          last_login: Between(new Date(now.setHours(0, 0, 0, 0)), now),
        },
      }),
      this.userRepository.count({
        where: {
          last_login: Between(last7Days, now),
        },
      }),
      this.userRepository.count({
        where: {
          last_login: Between(last30Days, now),
        },
      }),
      // Placeholder for session duration
      Promise.resolve(45),
      this.submissionRepository
        .createQueryBuilder('submission')
        .select('COUNT(*) / COUNT(DISTINCT submission.user_id)', 'avg')
        .getRawOne(),
      this.xpTransactionRepository
        .createQueryBuilder('xp')
        .select('SUM(xp.xp_amount)', 'total')
        .getRawOne(),
    ]);

    return {
      success: true,
      data: {
        activeUsers: {
          daily: dailyActiveUsers,
          weekly: weeklyActiveUsers,
          monthly: monthlyActiveUsers,
        },
        engagement: {
          avgSessionDurationMinutes: avgSessionDuration,
          avgExercisesPerUser: parseFloat(avgExercisesPerUser?.avg || 0).toFixed(2),
          totalXpEarned: parseInt(totalXpEarned?.total || 0),
        },
      },
    };
  }

}