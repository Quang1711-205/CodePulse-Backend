import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DashboardResponseDto,
  UserInfoDto,
  ContinueLearningDto,
  QuickStatsDto,
  LearningPathRecommendationDto,
  NotificationDto,
  RecentActivityDto,
  UpcomingChallengeDto,
  DailyGoalDto,
  WeeklyProgressDto,
} from './dto/dashboard-response.dto';
import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserBadge } from 'src/entities/user-badges.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { UserActivityLog } from 'src/entities/user-activity-logs.entity';
import { UserChallenge } from 'src/entities/user-challenges.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { Notification } from 'src/entities/notification.entity';

@Injectable()
export class DashboardService {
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
    private readonly badgeRepo: Repository<UserBadge>,
    @InjectRepository(LearningPath)
    private readonly pathRepo: Repository<LearningPath>,
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    @InjectRepository(UserActivityLog)
    private readonly activityRepo: Repository<UserActivityLog>,
    @InjectRepository(UserChallenge)
    private readonly challengeRepo: Repository<UserChallenge>,
    @InjectRepository(XpTransaction)
    private readonly xpRepo: Repository<XpTransaction>,
    @InjectRepository(GlobalLeaderboard)
    private readonly leaderboardRepo: Repository<GlobalLeaderboard>,
    @InjectRepository(WeeklyLeaderboard)
    private readonly weeklyLeaderboardRepo: Repository<WeeklyLeaderboard>,
  ) {}

  async getDashboard(userId: number): Promise<DashboardResponseDto> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [
      userInfo,
      continueLearning,
      quickStats,
      recommendations,
      notifications,
      recentActivities,
      upcomingChallenges,
      dailyGoals,
      weeklyProgress,
    ] = await Promise.all([
      this.getUserInfo(userId),
      this.getContinueLearning(userId),
      this.getQuickStats(userId),
      this.getRecommendations(userId),
      this.getNotifications(userId),
      this.getRecentActivities(userId),
      this.getUpcomingChallenges(userId),
      this.getDailyGoals(userId),
      this.getWeeklyProgress(userId),
    ]);

    return {
      userInfo,
      continueLearning,
      quickStats,
      recommendations,
      notifications,
      recentActivities,
      upcomingChallenges,
      dailyGoals,
      weeklyProgress,
    };
  }

  // =====================================================
  // 1️⃣ USER INFO - ENHANCED
  // =====================================================
  private async getUserInfo(userId: number): Promise<UserInfoDto> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    
    // Tính level từ XP (giả sử 100 XP = 1 level)
    const level = Math.floor(user.total_xp / 100);
    const nextLevelXp = (level + 1) * 100;

    return {
      userId: user.user_id,
      username: user.username,
      fullName: user.full_name,
      avatarUrl: user.avatar_url,
      email: user.email,
      totalXp: user.total_xp,
      hintPoints: user.hint_points,
      level,
      nextLevelXp,
      memberSince: user.created_at,
    };
  }

  // =====================================================
  // 2️⃣ CONTINUE LEARNING - ENHANCED
  // =====================================================
  private async getContinueLearning(
    userId: number,
  ): Promise<ContinueLearningDto | null> {
    // Tìm lesson gần nhất CHƯA hoàn thành
    const latestLesson = await this.lessonProgressRepo
      .createQueryBuilder('ulp')
      .leftJoinAndSelect('ulp.lesson', 'l')
      .leftJoinAndSelect('l.section', 's')
      .leftJoinAndSelect('s.path', 'p')
      .where('ulp.user_id = :userId', { userId })
      .andWhere('ulp.is_completed = false')
      .orderBy('ulp.last_accessed_at', 'DESC')
      .getOne();

    if (!latestLesson) {
      return null;
    }

    // Tìm bài tập tiếp theo chưa làm
    const nextExercise = await this.submissionRepo
      .createQueryBuilder('es')
      .leftJoin('es.exercise', 'e')
      .where('e.lesson_id = :lessonId', { lessonId: latestLesson.lesson.lesson_id })
      .andWhere('es.user_id = :userId', { userId })
      .andWhere('es.status != :status', { status: 'accepted' })
      .orderBy('e.display_order', 'ASC')
      .select('e.exercise_id')
      .getRawOne();

    return {
      pathId: latestLesson.lesson.section.path.path_id,
      pathTitle: latestLesson.lesson.section.path.path_name,
      pathDescription: latestLesson.lesson.section.path.description,
      sectionId: latestLesson.lesson.section.section_id,
      sectionName: latestLesson.lesson.section.section_name,
      lessonId: latestLesson.lesson.lesson_id,
      lessonTitle: latestLesson.lesson.lesson_title,
      lessonProgress: latestLesson.completion_percentage,
      completedExercises: latestLesson.completed_exercises,
      totalExercises: latestLesson.total_exercises,
      estimatedMinutes: latestLesson.lesson.estimated_minutes,
      lastAccessedAt: latestLesson.last_accessed_at,
      nextExerciseId: nextExercise?.exercise_id,
    };
  }

  // =====================================================
  // 3️⃣ QUICK STATS - ENHANCED
  // =====================================================
  private async getQuickStats(userId: number): Promise<QuickStatsDto> {
    // Tổng số lesson hoàn thành
    const totalLessons = await this.lessonProgressRepo.count({
      where: { user_id: userId, is_completed: true },
    });

    // Tổng số exercise hoàn thành
    const totalExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.status = :status', { status: 'accepted' })
      .select('COUNT(DISTINCT es.exercise_id)', 'count')
      .getRawOne();

    // Tổng số quiz hoàn thành
    const totalQuizzes = await this.userRepo.query(
      `SELECT COUNT(DISTINCT review_quiz_id) as count 
       FROM review_quiz_attempts 
       WHERE user_id = ? AND status IN ('excellent', 'good', 'passed')`,
      [userId],
    );

    // Streak
    const streak = await this.streakRepo.findOne({ where: { user_id: userId } });

    // Badges
    const totalBadges = await this.badgeRepo.count({ where: { user_id: userId } });

    // Global rank
    const rank = await this.leaderboardRepo.findOne({
      where: { user_id: userId },
      select: ['rank_position'],
    });

    // Weekly XP
    const weekStart = this.getWeekStart();
    const weeklyXp = await this.weeklyLeaderboardRepo.findOne({
      where: { user_id: userId, week_start_date: weekStart },
      select: ['weekly_xp'],
    });

    // Today XP
    const todayXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('DATE(xp.created_at) = CURDATE()')
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    // Average score & completion rate
    const submissionStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('AVG(es.score)', 'avgScore')
      .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
      .addSelect('COUNT(*)', 'total')
      .getRawOne();

    return {
      totalLessonsCompleted: totalLessons,
      totalExercisesCompleted: parseInt(totalExercises.count) || 0,
      totalQuizzesCompleted: parseInt(totalQuizzes[0]?.count) || 0,
      currentStreak: streak?.current_streak_days || 0,
      longestStreak: streak?.longest_streak_days || 0,
      totalBadges,
      globalRank: rank?.rank_position,
      weeklyXp: weeklyXp?.weekly_xp || 0,
      todayXp: parseInt(todayXp?.total) || 0,
      averageScore: parseFloat(submissionStats?.avgScore) || 0,
      completionRate: submissionStats?.total > 0
        ? (submissionStats.accepted / submissionStats.total) * 100
        : 0,
    };
  }

  // =====================================================
  // 4️⃣ RECOMMENDATIONS - ENHANCED
  // =====================================================
  private async getRecommendations(
    userId: number,
  ): Promise<LearningPathRecommendationDto[]> {
    // Lấy level hiện tại của user
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    const userLevel = Math.floor(user.total_xp / 100);

    // Lấy các path user đã học
    const enrolledPaths = await this.pathProgressRepo.find({
      where: { user_id: userId },
      select: ['path_id', 'is_completed'],
    });

    const completedPathIds = enrolledPaths
      .filter((p) => p.is_completed)
      .map((p) => p.path_id);

    const inProgressPathIds = enrolledPaths
      .filter((p) => !p.is_completed)
      .map((p) => p.path_id);
    // Xác định difficulty phù hợp
    let recommendedDifficulty: string[];
    if (userLevel < 5) {
      recommendedDifficulty = ['beginner'];
    } else if (userLevel < 15) {
      recommendedDifficulty = ['beginner', 'intermediate'];
    } else {
      recommendedDifficulty = ['intermediate', 'advanced'];
    }

    // Lấy paths phù hợp
    const paths = await this.pathRepo
      .createQueryBuilder('lp')
      .where('lp.is_active = true')
      .andWhere('lp.path_id NOT IN (:...completedIds)', {
        completedIds: completedPathIds.length > 0 ? completedPathIds : [0],
      })
      .andWhere('lp.difficulty_level IN (:...difficulties)', {
        difficulties: recommendedDifficulty,
      })
      .limit(3)
      .getMany();

    // Tính toán metrics cho mỗi path
    const recommendations = await Promise.all(
      paths.map(async (path) => {
        const totalLessons = await this.userRepo.query(
          `SELECT COUNT(DISTINCT l.lesson_id) as count
           FROM path_sections ps
           JOIN lessons l ON ps.section_id = l.section_id
           WHERE ps.path_id = ?`,
          [path.path_id],
        );

        const totalExercises = await this.userRepo.query(
          `SELECT COUNT(DISTINCT e.exercise_id) as count
           FROM path_sections ps
           JOIN lessons l ON ps.section_id = l.section_id
           JOIN exercises e ON l.lesson_id = e.lesson_id
           WHERE ps.path_id = ?`,
          [path.path_id],
        );

        const enrolledUsers = await this.pathProgressRepo.count({
          where: { path_id: path.path_id },
        });

        const avgRating = await this.userRepo.query(
          `SELECT AVG(rating) as avg FROM course_ratings WHERE path_id = ?`,
          [path.path_id],
        );

        // Tính match score dựa trên difficulty
        let matchScore = 50;
        if (path.difficulty_level === 'beginner' && userLevel < 5) matchScore = 90;
        if (path.difficulty_level === 'intermediate' && userLevel >= 5 && userLevel < 15)
          matchScore = 85;
        if (path.difficulty_level === 'advanced' && userLevel >= 15) matchScore = 95;

        // Lý do gợi ý
        let reason = 'Phù hợp với trình độ hiện tại';
        if (inProgressPathIds.includes(path.path_id)) {
          reason = 'Bạn đang học khóa này';
          matchScore += 20;
        }

        return {
          pathId: path.path_id,
          pathName: path.path_name,
          description: path.description,
          imageUrl: path.image_url,
          difficultyLevel: path.difficulty_level,
          estimatedHours: path.estimated_hours,
          totalLessons: parseInt(totalLessons[0]?.count) || 0,
          totalExercises: parseInt(totalExercises[0]?.count) || 0,
          enrolledUsers,
          averageRating: parseFloat(avgRating[0]?.avg) || 0,
          reason,
          matchScore: Math.min(matchScore, 100),
        };
      }),
    );

    return recommendations.sort((a, b) => b.matchScore - a.matchScore);
  }

  // =====================================================
  // 5️⃣ NOTIFICATIONS - ENHANCED
  // =====================================================
  private async getNotifications(userId: number): Promise<NotificationDto[]> {
    const notifications = await this.notificationRepo.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' },
      take: 5,
    });

    return notifications.map((n) => ({
      notificationId: n.notificationId,
      type: n.type,
      title: n.title,
      message: n.message,
      isRead: n.isRead,
      priority: n.priority,
      actionUrl: n.actionUrl,
      metadata: n.metadata,
      createdAt: n.createdAt,
    }));
  }

  // =====================================================
  // 6️⃣ RECENT ACTIVITIES - NEW
  // =====================================================
  private async getRecentActivities(userId: number): Promise<RecentActivityDto[]> {
    const activities = await this.activityRepo.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
      take: 10,
    });

    return activities.map((a) => ({
      activityType: a.activity_type,
      description: this.getActivityDescription(a),
      timestamp: a.created_at,
      xpEarned: a.xpEarned,
      relatedId: a.reference_id,
      relatedType: a.reference_type,
    }));
  }

  // =====================================================
  // 7️⃣ UPCOMING CHALLENGES - NEW
  // =====================================================
  private async getUpcomingChallenges(
    userId: number,
  ): Promise<UpcomingChallengeDto[]> {
    const challenges = await this.challengeRepo
      .createQueryBuilder('uc')
      .leftJoinAndSelect('uc.challenge', 'c')
      .where('uc.user_id = :userId', { userId })
      .andWhere('uc.status IN (:...statuses)', { statuses: ['not_started', 'in_progress'] })
      .andWhere('c.is_active = true')
      .orderBy('c.valid_to', 'ASC')
      .limit(5)
      .getMany();

    return challenges.map((uc) => {
      const progress = (uc.progress_value / uc.challenge.requirement_value) * 100;
      const now = new Date();
      const deadline = uc.challenge.valid_to;
      const isExpiringSoon = deadline && (deadline.getTime() - now.getTime()) < 86400000 * 3; // 3 days

      return {
        challengeId: uc.challenge.challenge_id,
        challengeName: uc.challenge.challenge_name,
        challengeType: uc.challenge.challenge_type,
        difficulty: uc.challenge.difficulty,
        progress,
        requirementValue: uc.challenge.requirement_value,
        currentValue: uc.progress_value,
        xpReward: uc.challenge.xp_reward,
        deadline,
        isExpiringSoon,
      };
    });
  }

  // =====================================================
  // 8️⃣ DAILY GOALS - NEW
  // =====================================================
  private async getDailyGoals(userId: number): Promise<DailyGoalDto[]> {
    const todayXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('DATE(xp.created_at) = CURDATE()')
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    const todayExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('DATE(es.submitted_at) = CURDATE()')
      .andWhere('es.status = :status', { status: 'accepted' })
      .getCount();

    const goals = [
      {
        goalType: 'daily_xp',
        targetValue: 50,
        currentValue: parseInt(todayXp?.total) || 0,
        progress: Math.min(((parseInt(todayXp?.total) || 0) / 50) * 100, 100),
        isCompleted: (parseInt(todayXp?.total) || 0) >= 50,
        xpReward: 10,
      },
      {
        goalType: 'daily_exercises',
        targetValue: 3,
        currentValue: todayExercises,
        progress: Math.min((todayExercises / 3) * 100, 100),
        isCompleted: todayExercises >= 3,
        xpReward: 15,
      },
    ];

    return goals;
  }

  // =====================================================
  // 9️⃣ WEEKLY PROGRESS - NEW
  // =====================================================
  private async getWeeklyProgress(userId: number): Promise<WeeklyProgressDto> {
    const weekStart = this.getWeekStart();
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const dailyData = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);

      const dayXp = await this.xpRepo
        .createQueryBuilder('xp')
        .where('xp.user_id = :userId', { userId })
        .andWhere('DATE(xp.created_at) = :date', { date: date.toISOString().split('T')[0] })
        .select('SUM(xp.xp_amount)', 'total')
        .getRawOne();

      const dayExercises = await this.submissionRepo
        .createQueryBuilder('es')
        .where('es.user_id = :userId', { userId })
        .andWhere('DATE(es.submitted_at) = :date', { date: date.toISOString().split('T')[0] })
        .andWhere('es.status = :status', { status: 'accepted' })
        .getCount();

      dailyData.push({
        date,
        xpEarned: parseInt(dayXp?.total) || 0,
        exercisesCompleted: dayExercises,
        timeSpentMinutes: 0, // TODO: Track from activity logs
      });
    }

    const weeklyXp = dailyData.reduce((sum, d) => sum + d.xpEarned, 0);

    const weeklyRank = await this.weeklyLeaderboardRepo.findOne({
      where: { user_id: userId, week_start_date: weekStart },
      select: ['rank_position'],
    });

    return {
      weekStart,
      weekEnd,
      dailyProgress: dailyData,
      weeklyXp,
      weeklyRank: weeklyRank?.rank_position,
    };
  }

  // =====================================================
  // HELPER METHODS
  // =====================================================
  private getWeekStart(): Date {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.setDate(diff));
  }

  private getActivityDescription(activity: any): string {
    const descriptions = {
      exercise_submit: 'Đã nộp bài tập',
      quiz_complete: 'Hoàn thành quiz',
      lesson_view: 'Đã xem bài học',
      challenge_completed: 'Hoàn thành thử thách',
      badge_earned: 'Nhận huy hiệu mới',
    };
    return descriptions[activity.activityType] || activity.activityType;
  }
}
