import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserBadge } from 'src/entities/user-badges.entity';
import { Badge } from 'src/entities/badges.entity';
import { UserActivityLog } from 'src/entities/user-activity-logs.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { ReviewQuizAttempt } from 'src/entities/review-quiz-attempts.entity';
import { UserChallenge } from 'src/entities/user-challenges.entity';
import { ExerciseComment } from 'src/entities/exercise-comments.entity';

import {
  UpdateProfileDto,
  ChangePasswordDto,
  UserProfileResponseDto,
  UserActivityResponseDto,
  UserStatsResponseDto,
} from './dto/profile.dto';

@Injectable()
export class UserProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(UserLessonProgress)
    private readonly lessonProgressRepo: Repository<UserLessonProgress>,
    @InjectRepository(UserPathProgress)
    private readonly pathProgressRepo: Repository<UserPathProgress>,
    @InjectRepository(UserStreak)
    private readonly streakRepo: Repository<UserStreak>,
    @InjectRepository(ExerciseSubmission)
    private readonly submissionRepo: Repository<ExerciseSubmission>,
    @InjectRepository(UserBadge)
    private readonly userBadgeRepo: Repository<UserBadge>,
    @InjectRepository(Badge)
    private readonly badgeRepo: Repository<Badge>,
    @InjectRepository(UserActivityLog)
    private readonly activityRepo: Repository<UserActivityLog>,
    @InjectRepository(GlobalLeaderboard)
    private readonly globalLeaderboardRepo: Repository<GlobalLeaderboard>,
    @InjectRepository(WeeklyLeaderboard)
    private readonly weeklyLeaderboardRepo: Repository<WeeklyLeaderboard>,
    @InjectRepository(ReviewQuizAttempt)
    private readonly quizAttemptRepo: Repository<ReviewQuizAttempt>,
    @InjectRepository(UserChallenge)
    private readonly challengeRepo: Repository<UserChallenge>,
    @InjectRepository(ExerciseComment)
    private readonly commentRepo: Repository<ExerciseComment>,
  ) {}

  // =====================================================
  // GET FULL PROFILE
  // =====================================================
  async getProfile(userId: number): Promise<UserProfileResponseDto> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [stats, badges, recentAchievements, learningPaths] = await Promise.all([
      this.getUserStats(userId),
      this.getUserBadges(userId),
      this.getRecentAchievements(userId),
      this.getLearningPathsProgress(userId),
    ]);

    const level = this.calculateLevel(user.total_xp);
    const nextLevelXp = this.getNextLevelXp(level);

    return {
      userId: user.user_id,
      username: user.username,
      email: user.email,
      fullName: user.full_name,
      avatarUrl: user.avatar_url,
      totalXp: user.total_xp,
      hintPoints: user.hint_points,
      level,
      nextLevelXp,
      memberSince: user.created_at,
      lastLogin: user.last_login,
      stats,
      badges,
      recentAchievements,
      learningPaths,
    };
  }

  // =====================================================
  // UPDATE PROFILE
  // =====================================================
  async updateProfile(userId: number, dto: UpdateProfileDto): Promise<User> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.fullName) {
      user.full_name = dto.fullName;
    }

    if (dto.avatarUrl) {
      user.avatar_url = dto.avatarUrl;
    }

    return this.userRepo.save(user);
  }

  // =====================================================
  // CHANGE PASSWORD
  // =====================================================
  async changePassword(userId: number, dto: ChangePasswordDto): Promise<void> {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValidPassword = await bcrypt.compare(dto.currentPassword, user.password_hash);
    if (!isValidPassword) {
      throw new BadRequestException('Current password is incorrect');
    }

    user.password_hash = await bcrypt.hash(dto.newPassword, 10);
    await this.userRepo.save(user);
  }

  // =====================================================
  // GET USER STATS
  // =====================================================
  private async getUserStats(userId: number) {
    // Lessons completed
    const totalLessonsCompleted = await this.lessonProgressRepo.count({
      where: { user_id: userId, is_completed: true },
    });

    // Exercises completed
    const exerciseStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('COUNT(DISTINCT es.exercise_id)', 'completed')
      .addSelect('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
      .getRawOne();

    // Quizzes completed
    const totalQuizzesCompleted = await this.quizAttemptRepo.count({
      where: {
        user_id: userId,
        status: 'passed' as any,
      },
    });

    // Badges
    const totalBadges = await this.userBadgeRepo.count({ where: { user_id: userId } });

    // Streak
    const streak = await this.streakRepo.findOne({ where: { user_id: userId } });

    // Rank
    const globalRank = await this.globalLeaderboardRepo.findOne({
      where: { user_id: userId },
      select: ['rank_position'],
    });

    return {
      totalLessonsCompleted,
      totalExercisesCompleted: parseInt(exerciseStats?.completed) || 0,
      totalQuizzesCompleted,
      totalBadges,
      currentStreak: streak?.current_streak_days || 0,
      longestStreak: streak?.longest_streak_days || 0,
      globalRank: globalRank?.rank_position || 0,
      totalSubmissions: parseInt(exerciseStats?.total) || 0,
      acceptedSubmissions: parseInt(exerciseStats?.accepted) || 0,
      acceptanceRate:
        exerciseStats?.total > 0
          ? (exerciseStats.accepted / exerciseStats.total) * 100
          : 0,
    };
  }

  // =====================================================
  // GET USER BADGES
  // =====================================================
  private async getUserBadges(userId: number) {
    const userBadges = await this.userBadgeRepo
      .createQueryBuilder('ub')
      .leftJoinAndSelect('ub.badge', 'b')
      .where('ub.user_id = :userId', { userId })
      .orderBy('ub.earned_at', 'DESC')
      .getMany();

    return userBadges.map((ub) => ({
      badgeId: ub.badge.badge_id,
      badgeName: ub.badge.badge_name,
      description: ub.badge.description,
      iconUrl: ub.badge.icon_url,
      badgeType: ub.badge.badge_type,
      earnedAt: ub.earned_at,
    }));
  }

  // =====================================================
  // GET RECENT ACHIEVEMENTS
  // =====================================================
  private async getRecentAchievements(userId: number) {
    const activities = await this.activityRepo
      .createQueryBuilder('a')
      .where('a.user_id = :userId', { userId })
      .andWhere('a.activity_type IN (:...types)', {
        types: ['badge_earned', 'challenge_completed', 'assessment_complete'],
      })
      .orderBy('a.created_at', 'DESC')
      .limit(10)
      .getMany();

    return activities.map((a) => ({
      type: a.activity_type,
      title: this.getAchievementTitle(a.activity_type),
      description: this.getAchievementDescription(a),
      timestamp: a.created_at,
      xpEarned: 0, // TODO: Get from metadata
    }));
  }

  // =====================================================
  // GET LEARNING PATHS PROGRESS
  // =====================================================
  private async getLearningPathsProgress(userId: number) {
    const pathsProgress = await this.pathProgressRepo
      .createQueryBuilder('upp')
      .leftJoinAndSelect('upp.path', 'lp')
      .where('upp.user_id = :userId', { userId })
      .orderBy('upp.last_accessed', 'DESC')
      .getMany();

    return pathsProgress.map((p) => ({
      pathId: p.path.path_id,
      pathName: p.path.path_name,
      completionPercentage: p.completion_percentage,
      isCompleted: p.is_completed,
      startedAt: p.started_at,
      completedAt: p.completed_at,
    }));
  }

  // =====================================================
  // GET USER ACTIVITIES
  // =====================================================
  async getUserActivities(userId: number, page = 1, limit = 20): Promise<UserActivityResponseDto> {
    const [activities, total] = await this.activityRepo.findAndCount({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      totalActivities: total,
      activities: activities.map((a) => ({
        activityType: a.activity_type,
        description: this.getActivityDescription(a),
        timestamp: a.created_at,
        metadata: {
          referenceId: a.reference_id,
          referenceType: a.reference_type,
        },
      })),
    };
  }

  // =====================================================
  // GET DETAILED STATS
  // =====================================================
  async getDetailedStats(userId: number): Promise<UserStatsResponseDto> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    const level = this.calculateLevel(user.total_xp);

    // Global & Weekly Rank
    const [globalRank, weeklyRank] = await Promise.all([
      this.globalLeaderboardRepo.findOne({
        where: { user_id: userId },
        select: ['rank_position'],
      }),
      this.weeklyLeaderboardRepo.findOne({
        where: { user_id: userId },
        order: { week_start_date: 'DESC' },
        select: ['rank_position'],
      }),
    ]);

    // Learning stats
    const [totalLessons, completedLessons] = await Promise.all([
      this.lessonProgressRepo.count({ where: { user_id: userId } }),
      this.lessonProgressRepo.count({ where: { user_id: userId, is_completed: true } }),
    ]);

    const exerciseStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('COUNT(DISTINCT es.exercise_id)', 'totalExercises')
      .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'completed')
      .addSelect('COUNT(*)', 'totalSubmissions')
      .addSelect('AVG(es.score)', 'avgScore')
      .addSelect('MIN(es.execution_time_ms)', 'fastestTime')
      .getRawOne();

    const totalQuizzes = await this.quizAttemptRepo.count({ where: { user_id: userId } });
    const completedQuizzes = await this.quizAttemptRepo.count({
      where: { user_id: userId, status: 'passed' as any },
    });

    // Engagement
    const streak = await this.streakRepo.findOne({ where: { user_id: userId } });
    const totalLoginDays = await this.activityRepo
      .createQueryBuilder('a')
      .where('a.user_id = :userId', { userId })
      .andWhere('a.activity_type = :type', { type: 'login' })
      .select('COUNT(DISTINCT DATE(a.created_at))', 'days')
      .getRawOne();

    // Achievements
    const [totalBadges, completedChallenges, totalComments] = await Promise.all([
      this.userBadgeRepo.count({ where: { user_id: userId } }),
      this.challengeRepo.count({ where: { user_id: userId, is_completed: true } }),
      this.commentRepo.count({ where: { user_id: userId } }),
    ]);

    const helpfulComments = await this.commentRepo
      .createQueryBuilder('ec')
      .where('ec.user_id = :userId', { userId })
      .andWhere('ec.likes_count > 0')
      .getCount();

    return {
      overview: {
        totalXp: user.total_xp,
        level,
        globalRank: globalRank?.rank_position || 0,
        weeklyRank: weeklyRank?.rank_position || 0,
      },
      learning: {
        totalLessons,
        completedLessons,
        totalExercises: parseInt(exerciseStats?.totalExercises) || 0,
        completedExercises: parseInt(exerciseStats?.completed) || 0,
        totalQuizzes,
        completedQuizzes,
      },
      performance: {
        totalSubmissions: parseInt(exerciseStats?.totalSubmissions) || 0,
        acceptedSubmissions: parseInt(exerciseStats?.completed) || 0,
        acceptanceRate:
          exerciseStats?.totalSubmissions > 0
            ? (exerciseStats.completed / exerciseStats.totalSubmissions) * 100
            : 0,
        averageScore: parseFloat(exerciseStats?.avgScore) || 0,
        fastestSolveTime: parseInt(exerciseStats?.fastestTime) || 0,
        totalTimeSpent: 0, // TODO: Calculate from activity logs
      },
      engagement: {
        currentStreak: streak?.current_streak_days || 0,
        longestStreak: streak?.longest_streak_days || 0,
        totalLoginDays: parseInt(totalLoginDays?.days) || 0,
        lastLoginDate: user.last_login,
      },
      achievements: {
        totalBadges,
        completedChallenges,
        totalComments,
        helpfulCommentsCount: helpfulComments,
      },
    };
  }

  // =====================================================
  // HELPER METHODS
  // =====================================================
  private calculateLevel(xp: number): number {
    return Math.floor(xp / 100);
  }

  private getNextLevelXp(currentLevel: number): number {
    return (currentLevel + 1) * 100;
  }

  private getActivityDescription(activity: any): string {
    const descriptions = {
      login: 'Đăng nhập',
      exercise_submit: 'Nộp bài tập',
      quiz_complete: 'Hoàn thành quiz',
      lesson_view: 'Xem bài học',
      challenge_completed: 'Hoàn thành thử thách',
      badge_earned: 'Nhận huy hiệu',
      comment_posted: 'Đăng bình luận',
    };
    return descriptions[activity.activityType] || activity.activityType;
  }

  private getAchievementTitle(type: string): string {
    const titles = {
      badge_earned: 'Huy hiệu mới',
      challenge_completed: 'Hoàn thành thử thách',
      assessment_complete: 'Hoàn thành kiểm tra',
    };
    return titles[type] || type;
  }

  private getAchievementDescription(activity: any): string {
    return `Đã đạt được ${activity.activityType}`;
  }
}
