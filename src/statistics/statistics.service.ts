import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { ReviewQuizAttempt } from 'src/entities/review-quiz-attempts.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';

import {
  LearningStatsDto,
  TimeStatsDto,
  PerformanceStatsDto,
  ComparisonStatsDto,
  WeeklyActivityDto,
  MonthlyProgressDto,
  ActivityStatsDto
} from './dto/statistics.dto';

@Injectable()
export class StatisticsService {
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
    @InjectRepository(XpTransaction)
    private readonly xpRepo: Repository<XpTransaction>,
    @InjectRepository(GlobalLeaderboard)
    private readonly globalLeaderboardRepo: Repository<GlobalLeaderboard>,
    @InjectRepository(WeeklyLeaderboard)
    private readonly weeklyLeaderboardRepo: Repository<WeeklyLeaderboard>,
    @InjectRepository(ReviewQuizAttempt)
    private readonly quizAttemptRepo: Repository<ReviewQuizAttempt>,
    @InjectRepository(Exercise)
    private readonly exerciseRepo: Repository<Exercise>,
    @InjectRepository(PathSection)
    private readonly sectionRepo: Repository<PathSection>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
  ) {}

  // =====================================================
  // GET TIME STATISTICS (FIXED)
  // =====================================================
  async getTimeStats(userId: number): Promise<TimeStatsDto> {
    const streak = await this.streakRepo.findOne({ where: { user_id: userId } });

    // Calculate estimated time from lessons
    const completedLessons = await this.lessonProgressRepo
      .createQueryBuilder('ulp')
      .leftJoin('ulp.lesson', 'l')
      .where('ulp.user_id = :userId', { userId })
      .andWhere('ulp.is_completed = true')
      .select('SUM(l.estimated_minutes)', 'totalMinutes')
      .getRawOne();

    // Count active days this week
    const weekStart = this.getWeekStart();
    const activeDaysWeek = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :weekStart', { weekStart })
      .select('COUNT(DISTINCT DATE(es.submitted_at))', 'days')
      .getRawOne();

    // Count active days this month
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const activeDaysMonth = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :monthStart', { monthStart })
      .select('COUNT(DISTINCT DATE(es.submitted_at))', 'days')
      .getRawOne();

    // Most productive hour based on submissions
    const productiveHour = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('HOUR(es.submitted_at)', 'hour')
      .addSelect('COUNT(*)', 'count')
      .groupBy('HOUR(es.submitted_at)')
      .orderBy('count', 'DESC')
      .getRawOne();

    // Calculate study streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Check if user studied today or yesterday
    const recentActivity = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :yesterday', { yesterday })
      .getCount();

    let currentStreak = 0;
    let longestStreak = 0;

    if (recentActivity > 0) {
      // Calculate current streak
      let checkDate = new Date(today);
      let streakCount = 0;
      
      for (let i = 0; i < 365; i++) {
        const nextDate = new Date(checkDate);
        nextDate.setDate(nextDate.getDate() + 1);
        
        const hasActivity = await this.submissionRepo
          .createQueryBuilder('es')
          .where('es.user_id = :userId', { userId })
          .andWhere('es.submitted_at >= :checkDate', { checkDate })
          .andWhere('es.submitted_at < :nextDate', { nextDate })
          .getCount();

        if (hasActivity > 0) {
          streakCount++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
      currentStreak = streakCount;
    }

    // Calculate longest streak from all activities
    const allActiveDays = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('DISTINCT DATE(es.submitted_at)', 'activityDate')
      .orderBy('activityDate', 'ASC')
      .getRawMany();

    if (allActiveDays.length > 0) {
      let maxStreak = 1;
      let tempStreak = 1;
      
      for (let i = 1; i < allActiveDays.length; i++) {
        const prevDate = new Date(allActiveDays[i - 1].activityDate);
        const currDate = new Date(allActiveDays[i].activityDate);
        const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
          maxStreak = Math.max(maxStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      }
      longestStreak = maxStreak;
    }

    const totalMinutes = parseFloat(completedLessons?.totalMinutes) || 0;
    const totalDays = Math.max(parseInt(activeDaysMonth?.days) || 1, 1);

    return {
      totalTimeSpentMinutes: Math.round(totalMinutes),
      averageDailyMinutes: Math.round(totalMinutes / totalDays),
      mostProductiveHour: parseInt(productiveHour?.hour) || 14,
      studyStreak: {
        current: currentStreak,
        longest: longestStreak,
        lastActivityDate: streak?.last_activity_date || new Date(),
      },
      activeDaysThisWeek: parseInt(activeDaysWeek?.days) || 0,
      activeDaysThisMonth: parseInt(activeDaysMonth?.days) || 0,
    };
  }

  // =====================================================
  // GET COMPARISON STATISTICS (FIXED WITH REAL-TIME LEADERBOARD)
  // =====================================================
  async getComparisonStats(userId: number): Promise<ComparisonStatsDto> {
    // Build real-time global leaderboard from users table
    const allUsers = await this.userRepo
      .createQueryBuilder('u')
      .where('u.is_active = true')
      .orderBy('u.total_xp', 'DESC')
      .addOrderBy('u.user_id', 'ASC')
      .select(['u.user_id', 'u.username', 'u.total_xp'])
      .getMany();

    // Find user's global rank
    const userGlobalRank = allUsers.findIndex(u => u.user_id === userId) + 1;

    // Build weekly leaderboard
    const weekStart = this.getWeekStart();
    const weeklyXpData = await this.xpRepo
      .createQueryBuilder('xp')
      .leftJoin('xp.user', 'u')
      .where('xp.created_at >= :weekStart', { weekStart })
      .andWhere('u.is_active = true')
      .select('xp.user_id', 'userId')
      .addSelect('u.username', 'username')
      .addSelect('SUM(xp.xp_amount)', 'weeklyXp')
      .groupBy('xp.user_id')
      .addGroupBy('u.username')
      .orderBy('weeklyXp', 'DESC')
      .addOrderBy('xp.user_id', 'ASC')
      .getRawMany();

    const userWeeklyRank = weeklyXpData.findIndex(u => u.userId === userId) + 1;

    // Calculate percentile
    const totalUsers = allUsers.length;
    const percentile = userGlobalRank > 0
      ? Math.round(((totalUsers - userGlobalRank) / totalUsers) * 100)
      : 0;

    // Calculate average stats
    const avgStats = await this.userRepo
      .createQueryBuilder('u')
      .where('u.is_active = true')
      .select('AVG(u.total_xp)', 'avgXp')
      .getRawOne();

    const avgExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .select('COUNT(DISTINCT es.exercise_id) / COUNT(DISTINCT es.user_id)', 'avg')
      .where('es.status = :status', { status: 'accepted' })
      .getRawOne();

    const avgStreak = await this.streakRepo
      .createQueryBuilder('s')
      .select('AVG(s.current_streak_days)', 'avg')
      .getRawOne();

    // Get user stats
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    const userExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.status = :status', { status: 'accepted' })
      .select('COUNT(DISTINCT es.exercise_id)', 'count')
      .getRawOne();

    const userStreak = await this.streakRepo.findOne({ where: { user_id: userId } });

    // Top 10 performers
    const topPerformers = allUsers.slice(0, 10).map((u, index) => ({
      userId: u.user_id,
      username: u.username,
      totalXp: u.total_xp,
      rank: index + 1,
    }));

    return {
      userRank: {
        global: userGlobalRank || 0,
        weekly: userWeeklyRank || 0,
        percentile: percentile,
      },
      comparisonWithAverage: {
        xpDifference: Math.round(user.total_xp - (parseFloat(avgStats?.avgXp) || 0)),
        exercisesDifference: Math.round((parseInt(userExercises?.count) || 0) - (parseFloat(avgExercises?.avg) || 0)),
        streakDifference: Math.round((userStreak?.current_streak_days || 0) - (parseFloat(avgStreak?.avg) || 0)),
      },
      topPerformers,
    };
  }

  // =====================================================
  // GET LEARNING STATISTICS
  // =====================================================
  async getLearningStats(userId: number): Promise<LearningStatsDto> {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    const level = this.calculateLevel(user.total_xp);
    const nextLevelXp = this.getNextLevelXp(level);
    const currentLevelXp = level * 100;

    // Weekly XP
    const weekStart = this.getWeekStart();
    const weeklyXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('xp.created_at >= :weekStart', { weekStart })
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    // Today XP
    const todayXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('DATE(xp.created_at) = CURDATE()')
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    // Lessons
    const lessonsCompleted = await this.lessonProgressRepo.count({
      where: { user_id: userId, is_completed: true },
    });
    const lessonsInProgress = await this.lessonProgressRepo.count({
      where: { user_id: userId, is_completed: false },
    });

    // Exercises
    const exerciseStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('COUNT(DISTINCT CASE WHEN es.status = "accepted" THEN es.exercise_id END)', 'completed')
      .addSelect('COUNT(DISTINCT es.exercise_id)', 'inProgress')
      .addSelect('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
      .addSelect('AVG(es.score)', 'avgScore')
      .getRawOne();

    // Quizzes
    const quizzesCompleted = await this.quizAttemptRepo.count({
      where: { user_id: userId, status: 'passed' as any },
    });

    return {
      totalXp: user.total_xp,
      weeklyXp: parseInt(weeklyXp?.total) || 0,
      todayXp: parseInt(todayXp?.total) || 0,
      level,
      nextLevelXp,
      progressToNextLevel: Math.round(((user.total_xp - currentLevelXp) / 100) * 100),

      lessonsCompleted,
      lessonsInProgress,
      exercisesCompleted: parseInt(exerciseStats?.completed) || 0,
      exercisesInProgress: parseInt(exerciseStats?.inProgress) || 0,
      quizzesCompleted,

      averageScore: parseFloat(exerciseStats?.avgScore) || 0,
      totalSubmissions: parseInt(exerciseStats?.total) || 0,
      acceptedSubmissions: parseInt(exerciseStats?.accepted) || 0,
      acceptanceRate:
        exerciseStats?.total > 0
          ? (exerciseStats.accepted / exerciseStats.total) * 100
          : 0,
    };
  }

  // =====================================================
  // GET PERFORMANCE STATISTICS
  // =====================================================
  async getPerformanceStats(userId: number): Promise<PerformanceStatsDto> {
    // Stats by difficulty
    const difficultyStats = await Promise.all(
      ['easy', 'medium', 'hard'].map(async (difficulty) => {
        const stats = await this.submissionRepo
          .createQueryBuilder('es')
          .leftJoin('es.exercise', 'e')
          .where('es.user_id = :userId', { userId })
          .andWhere('e.difficulty = :difficulty', { difficulty })
          .select('COUNT(DISTINCT e.exercise_id)', 'total')
          .addSelect('COUNT(DISTINCT CASE WHEN es.status = "accepted" THEN e.exercise_id END)', 'solved')
          .addSelect('AVG(es.score)', 'avgScore')
          .getRawOne();

        return {
          difficulty,
          total: parseInt(stats?.total) || 0,
          solved: parseInt(stats?.solved) || 0,
          averageScore: parseFloat(stats?.avgScore) || 0,
        };
      }),
    );

    const byDifficulty = {
      easy: difficultyStats[0],
      medium: difficultyStats[1],
      hard: difficultyStats[2],
    };

    // Stats by section
    const sections = await this.sectionRepo.find({
      where: { is_active: true },
      order: { display_order: 'ASC' },
    });

    const bySection = await Promise.all(
      sections.map(async (section) => {
        const stats = await this.submissionRepo
          .createQueryBuilder('es')
          .leftJoin('es.exercise', 'e')
          .leftJoin('e.lesson', 'l')
          .where('es.user_id = :userId', { userId })
          .andWhere('l.section_id = :sectionId', { sectionId: section.section_id })
          .select('COUNT(DISTINCT e.exercise_id)', 'total')
          .addSelect('COUNT(DISTINCT CASE WHEN es.status = "accepted" THEN e.exercise_id END)', 'completed')
          .addSelect('AVG(es.score)', 'avgScore')
          .getRawOne();

        const total = parseInt(stats?.total) || 0;
        const completed = parseInt(stats?.completed) || 0;

        return {
          sectionId: section.section_id,
          sectionName: section.section_name,
          totalExercises: total,
          completedExercises: completed,
          averageScore: parseFloat(stats?.avgScore) || 0,
          completionRate: total > 0 ? (completed / total) * 100 : 0,
        };
      }),
    );

    // Recent performance (last 7 days)
    const recentPerformance = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayStats = await this.submissionRepo
        .createQueryBuilder('es')
        .where('es.user_id = :userId', { userId })
        .andWhere('es.submitted_at >= :date', { date })
        .andWhere('es.submitted_at < :nextDate', { nextDate })
        .andWhere('es.status = :status', { status: 'accepted' })
        .select('COUNT(DISTINCT es.exercise_id)', 'solved')
        .addSelect('AVG(es.score)', 'avgScore')
        .getRawOne();

      const dayXp = await this.xpRepo
        .createQueryBuilder('xp')
        .where('xp.user_id = :userId', { userId })
        .andWhere('xp.created_at >= :date', { date })
        .andWhere('xp.created_at < :nextDate', { nextDate })
        .select('SUM(xp.xp_amount)', 'total')
        .getRawOne();

      recentPerformance.push({
        date,
        exercisesSolved: parseInt(dayStats?.solved) || 0,
        averageScore: parseFloat(dayStats?.avgScore) || 0,
        totalXp: parseInt(dayXp?.total) || 0,
      });
    }

    return {
      byDifficulty,
      bySection: bySection.filter((s) => s.totalExercises > 0),
      recentPerformance,
    };
  }

  // =====================================================
  // GET WEEKLY ACTIVITY
  // =====================================================
  async getWeeklyActivity(userId: number): Promise<WeeklyActivityDto> {
    const weekStart = this.getWeekStart();
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const dailyActivities = [];
    let weeklyTotals = {
      totalXp: 0,
      totalExercises: 0,
      totalLessons: 0,
      totalTimeMinutes: 0,
    };

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayXp = await this.xpRepo
        .createQueryBuilder('xp')
        .where('xp.user_id = :userId', { userId })
        .andWhere('xp.created_at >= :date', { date })
        .andWhere('xp.created_at < :nextDate', { nextDate })
        .select('SUM(xp.xp_amount)', 'total')
        .getRawOne();

      const dayExercises = await this.submissionRepo
        .createQueryBuilder('es')
        .where('es.user_id = :userId', { userId })
        .andWhere('es.submitted_at >= :date', { date })
        .andWhere('es.submitted_at < :nextDate', { nextDate })
        .andWhere('es.status = :status', { status: 'accepted' })
        .select('COUNT(DISTINCT es.exercise_id)', 'count')
        .getRawOne();

      const dayLessons = await this.lessonProgressRepo
        .createQueryBuilder('ulp')
        .where('ulp.user_id = :userId', { userId })
        .andWhere('DATE(ulp.completed_at) = :dateStr', {
          dateStr: date.toISOString().split('T')[0],
        })
        .andWhere('ulp.is_completed = true')
        .getCount();

      const xpEarned = parseInt(dayXp?.total) || 0;
      const exercisesCompleted = parseInt(dayExercises?.count) || 0;
      const lessonsCompleted = dayLessons;

      dailyActivities.push({
        date,
        dayOfWeek: this.getDayOfWeek(date),
        xpEarned,
        exercisesCompleted,
        lessonsCompleted,
        timeSpentMinutes: 0,
      });

      weeklyTotals.totalXp += xpEarned;
      weeklyTotals.totalExercises += exercisesCompleted;
      weeklyTotals.totalLessons += lessonsCompleted;
    }

    return {
      weekStart,
      weekEnd,
      dailyActivities,
      weeklyTotals,
    };
  }

  // =====================================================
  // GET MONTHLY PROGRESS
  // =====================================================
  async getMonthlyProgress(userId: number, month?: number, year?: number): Promise<MonthlyProgressDto> {
    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    const monthStart = new Date(targetYear, targetMonth - 1, 1);
    const monthEnd = new Date(targetYear, targetMonth, 0);

    // Weekly breakdown
    const weeklyBreakdown = [];
    let currentWeek = new Date(monthStart);
    let weekNumber = 1;

    while (currentWeek <= monthEnd) {
      const weekEnd = new Date(currentWeek);
      weekEnd.setDate(weekEnd.getDate() + 6);

      const weekXp = await this.xpRepo
        .createQueryBuilder('xp')
        .where('xp.user_id = :userId', { userId })
        .andWhere('xp.created_at >= :start', { start: currentWeek })
        .andWhere('xp.created_at <= :end', { end: weekEnd })
        .select('SUM(xp.xp_amount)', 'total')
        .getRawOne();

      const weekExercises = await this.submissionRepo
        .createQueryBuilder('es')
        .where('es.user_id = :userId', { userId })
        .andWhere('es.submitted_at >= :start', { start: currentWeek })
        .andWhere('es.submitted_at <= :end', { end: weekEnd })
        .andWhere('es.status = :status', { status: 'accepted' })
        .select('COUNT(DISTINCT es.exercise_id)', 'count')
        .getRawOne();

      weeklyBreakdown.push({
        weekNumber,
        xpEarned: parseInt(weekXp?.total) || 0,
        exercisesCompleted: parseInt(weekExercises?.count) || 0,
      });

      currentWeek.setDate(currentWeek.getDate() + 7);
      weekNumber++;
    }

    // Monthly totals
    const monthXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('xp.created_at >= :start', { start: monthStart })
      .andWhere('xp.created_at <= :end', { end: monthEnd })
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    const monthExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :start', { start: monthStart })
      .andWhere('es.submitted_at <= :end', { end: monthEnd })
      .andWhere('es.status = :status', { status: 'accepted' })
      .select('COUNT(DISTINCT es.exercise_id)', 'count')
      .getRawOne();

    const monthLessons = await this.lessonProgressRepo.count({
      where: {
        user_id: userId,
        is_completed: true,
        completed_at: Between(monthStart, monthEnd),
      },
    });

    // Last month comparison
    const lastMonthStart = new Date(targetYear, targetMonth - 2, 1);
    const lastMonthEnd = new Date(targetYear, targetMonth - 1, 0);

    const lastMonthXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('xp.created_at >= :start', { start: lastMonthStart })
      .andWhere('xp.created_at <= :end', { end: lastMonthEnd })
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    const lastMonthExercises = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :start', { start: lastMonthStart })
      .andWhere('es.submitted_at <= :end', { end: lastMonthEnd })
      .andWhere('es.status = :status', { status: 'accepted' })
      .select('COUNT(DISTINCT es.exercise_id)', 'count')
      .getRawOne();

    const thisMonthXp = parseInt(monthXp?.total) || 0;
    const lastXp = parseInt(lastMonthXp?.total) || 0;
    const thisMonthEx = parseInt(monthExercises?.count) || 0;
    const lastEx = parseInt(lastMonthExercises?.count) || 0;

    return {
      month: this.getMonthName(targetMonth),
      year: targetYear,
      weeklyBreakdown,
      monthlyTotals: {
        totalXp: thisMonthXp,
        totalExercises: thisMonthEx,
        totalLessons: monthLessons,
      },
      comparisonWithLastMonth: {
        xpGrowth: lastXp > 0 ? ((thisMonthXp - lastXp) / lastXp) * 100 : 0,
        exercisesGrowth: lastEx > 0 ? ((thisMonthEx - lastEx) / lastEx) * 100 : 0,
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

  private getWeekStart(): Date {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  }

  private getDayOfWeek(date: Date): string {
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    return days[date.getDay()];
  }

  private getMonthName(month: number): string {
    const months = [
      'Tháng 1',
      'Tháng 2',
      'Tháng 3',
      'Tháng 4',
      'Tháng 5',
      'Tháng 6',
      'Tháng 7',
      'Tháng 8',
      'Tháng 9',
      'Tháng 10',
      'Tháng 11',
      'Tháng 12',
    ];
    return months[month - 1];
  }

    
  async getActivityStats(userId: number): Promise<ActivityStatsDto> {
    // ==================== CÁC QUERY CŨ (giữ nguyên) ====================
    const activeDays = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('COUNT(DISTINCT DATE(es.submitted_at))', 'count')
      .getRawOne();

    const weekStart = this.getWeekStart();
    const activeDaysWeek = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :weekStart', { weekStart })
      .select('COUNT(DISTINCT DATE(es.submitted_at))', 'days')
      .getRawOne();

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const activeDaysMonth = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :monthStart', { monthStart })
      .select('COUNT(DISTINCT DATE(es.submitted_at))', 'days')
      .getRawOne();

    const dayStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('DAYNAME(es.submitted_at)', 'dayName')
      .addSelect('COUNT(*)', 'count')
      .groupBy('DAYNAME(es.submitted_at)')
      .orderBy('count', 'DESC')
      .getRawOne();

    const hourStats = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('HOUR(es.submitted_at)', 'hour')
      .addSelect('COUNT(*)', 'count')
      .groupBy('HOUR(es.submitted_at)')
      .orderBy('count', 'DESC')
      .getRawOne();

    const hour = parseInt(hourStats?.hour) || 14;
    const peakTime = this.getPeakActivityTime(hour);

    const { currentStreak, longestStreak } = await this.calculateStreaks(userId);

    const totalSubmissions = await this.submissionRepo.count({ where: { user_id: userId } });
    const totalDays = parseInt(activeDays?.count) || 1;
    const avgPerDay = totalSubmissions / totalDays;

    const productiveDay = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('DATE(es.submitted_at)', 'date')
      .addSelect('COUNT(*)', 'submissions')
      .groupBy('DATE(es.submitted_at)')
      .orderBy('submissions', 'DESC')
      .limit(1)
      .getRawOne();

    const productiveDayXp = await this.xpRepo
      .createQueryBuilder('xp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('DATE(xp.created_at) = :date', { date: productiveDay?.date })
      .select('SUM(xp.xp_amount)', 'total')
      .getRawOne();

    // ==================== WEEKEND / WEEKDAY & CONSECUTIVE (bắt buộc) ====================
    const weekendCount = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('DAYOFWEEK(es.submitted_at) IN (1, 7)')
      .getCount();

    const weekdayCount = totalSubmissions - weekendCount;
    const weekendPct = totalSubmissions > 0 ? (weekendCount / totalSubmissions) * 100 : 0;
    const weekdayPct = totalSubmissions > 0 ? (weekdayCount / totalSubmissions) * 100 : 0;

    const consecutiveActiveDays = await this.getConsecutiveActiveDays(userId);

    // ==================== 4 FIELD MỚI CHO FRONTEND ====================
    const heatmap = await this.generateHeatmap(userId);

    const peakHoursRaw = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('HOUR(es.submitted_at)', 'hour')
      .addSelect('COUNT(*)', 'value')
      .groupBy('HOUR(es.submitted_at)')
      .orderBy('hour', 'ASC')
      .getRawMany();

    const peakHours = peakHoursRaw.map(h => ({
      hour: `${h.hour.toString().padStart(2, '0')}:00`,
      value: parseInt(h.value),
    }));

    const dayDistRaw = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('DAYNAME(es.submitted_at)', 'name')
      .addSelect('COUNT(*)', 'value')
      .groupBy('DAYNAME(es.submitted_at)')
      .getRawMany();

    const activeDaysDist = dayDistRaw.map(d => ({
      name: this.translateDay(d.name),
      value: parseInt(d.value),
    }));

    const recentSubmissions = await this.getRecentSubmissions(userId);

    // ==================== RETURN ĐẦY ĐỦ (không thiếu field nào) ====================
    return {
      totalSessions: totalSubmissions,
      activeDaysTotal: totalDays,
      activeDaysThisWeek: parseInt(activeDaysWeek?.days) || 0,
      activeDaysThisMonth: parseInt(activeDaysMonth?.days) || 0,

      currentStreak,
      longestStreak,
      lastActivityDate: (await this.submissionRepo.findOne({
        where: { user_id: userId },
        order: { submitted_at: 'DESC' },
      }))?.submitted_at || new Date(),

      mostActiveDay: this.translateDay(dayStats?.dayName) || 'Thứ 2',
      mostActiveHour: hour,
      peakActivityTime: peakTime,

      avgSubmissionsPerDay: Math.round(avgPerDay * 10) / 10,
      avgSubmissionsPerSession: 1,

      mostProductiveDay: {
        date: productiveDay?.date ? new Date(productiveDay.date) : new Date(),
        submissions: parseInt(productiveDay?.submissions) || 0,
        xpEarned: parseInt(productiveDayXp?.total) || 0,
      },

      consecutiveActiveDays,
      weekendActivity: Math.round(weekendPct),
      weekdayActivity: Math.round(weekdayPct),

      // 4 field mới
      heatmap,
      peakHours,
      activeDaysDist,
      recentSubmissions,
    };
  }

  // =====================================================
  // Helper Methods
  // =====================================================
  private async calculateStreaks(userId: number): Promise<{currentStreak: number, longestStreak: number}> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Check if active today or yesterday
    const recentActivity = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= :yesterday', { yesterday })
      .getCount();

    let currentStreak = 0;
    
    if (recentActivity > 0) {
      // Calculate current streak going backwards
      let checkDate = new Date(today);
      
      for (let i = 0; i < 365; i++) {
        const nextDate = new Date(checkDate);
        nextDate.setDate(nextDate.getDate() + 1);
        
        const hasActivity = await this.submissionRepo
          .createQueryBuilder('es')
          .where('es.user_id = :userId', { userId })
          .andWhere('es.submitted_at >= :checkDate', { checkDate })
          .andWhere('es.submitted_at < :nextDate', { nextDate })
          .getCount();

        if (hasActivity > 0) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Calculate longest streak from all activities
    const allActiveDays = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .select('DISTINCT DATE(es.submitted_at)', 'activityDate')
      .orderBy('activityDate', 'ASC')
      .getRawMany();

    let longestStreak = 0;
    if (allActiveDays.length > 0) {
      let maxStreak = 1;
      let tempStreak = 1;
      
      for (let i = 1; i < allActiveDays.length; i++) {
        const prevDate = new Date(allActiveDays[i - 1].activityDate);
        const currDate = new Date(allActiveDays[i].activityDate);
        const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
          maxStreak = Math.max(maxStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      }
      longestStreak = maxStreak;
    }

    return { currentStreak, longestStreak };
  }

  private async getConsecutiveActiveDays(userId: number): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let consecutive = 0;
    let checkDate = new Date(today);
    
    for (let i = 0; i < 30; i++) {
      const nextDate = new Date(checkDate);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const hasActivity = await this.submissionRepo
        .createQueryBuilder('es')
        .where('es.user_id = :userId', { userId })
        .andWhere('es.submitted_at >= :checkDate', { checkDate })
        .andWhere('es.submitted_at < :nextDate', { nextDate })
        .getCount();

      if (hasActivity > 0) {
        consecutive++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return consecutive;
  }

  private getPeakActivityTime(hour: number): string {
    if (hour >= 5 && hour < 12) return 'Buổi sáng';
    if (hour >= 12 && hour < 18) return 'Buổi chiều';
    if (hour >= 18 && hour < 22) return 'Buổi tối';
    return 'Đêm khuya';
  }

  private translateDay(dayName: string): string {
    const days = {
      'Monday': 'Thứ 2',
      'Tuesday': 'Thứ 3',
      'Wednesday': 'Thứ 4',
      'Thursday': 'Thứ 5',
      'Friday': 'Thứ 6',
      'Saturday': 'Thứ 7',
      'Sunday': 'Chủ nhật',
    };
    return days[dayName] || dayName;
  }


  private async generateHeatmap(userId: number) {
    const weeks = 26;
    const data = [];
    const now = new Date();

    for (let w = 0; w < weeks; w++) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - w * 7 - 6); // Sunday of that week

      for (let d = 0; d < 7; d++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + d);

        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const count = await this.submissionRepo
          .createQueryBuilder('es')
          .where('es.user_id = :userId', { userId })
          .andWhere('es.submitted_at >= :date', { date })
          .andWhere('es.submitted_at < :nextDay', { nextDay })
          .getCount();

        data.push({ week: w, day: d, count });
      }
    }
    return data;
  }

  private async getRecentSubmissions(userId: number) {
    const rows = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.submitted_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)')
      .select('DATE(es.submitted_at)', 'date')
      .addSelect('COUNT(DISTINCT es.exercise_id)', 'exercises')
      .addSelect('0', 'lessons')                    // bạn chưa track lesson submit
      .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 10 ELSE 5 END)', 'xp') // ước lượng
      .addSelect('CASE WHEN COUNT(*) > 5 THEN "best" WHEN COUNT(*) > 3 THEN "hot" ELSE "normal" END', 'status')
      .groupBy('DATE(es.submitted_at)')
      .orderBy('date', 'DESC')
      .getRawMany();

    return rows.map(r => ({
      date: r.date,
      exercises: parseInt(r.exercises),
      lessons: parseInt(r.lessons),
      xp: parseInt(r.xp),
      status: r.status
    }));
  }
}