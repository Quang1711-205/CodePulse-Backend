export class UserInfoDto {
  userId: number;
  username: string;
  fullName: string;
  avatarUrl: string;
  email: string;
  totalXp: number;
  hintPoints: number;
  level: number; 
  nextLevelXp: number;
  memberSince: Date;
  currentLevelXp: number;
  xpToNextLevel: number;
  progressToNextLevel: number; // 0-100 %
}

export class ContinueLearningDto {
  pathId: number;
  pathTitle: string;
  pathDescription: string;
  sectionId: number;
  sectionName: string;
  lessonId: number;
  lessonTitle: string;
  lessonProgress: number; // 0-100
  completedExercises: number;
  totalExercises: number;
  estimatedMinutes: number;
  lastAccessedAt: Date;
  nextExerciseId?: number; // Bài tập tiếp theo chưa làm
}

export class QuickStatsDto {
  totalLessonsCompleted: number;
  totalExercisesCompleted: number;
  totalQuizzesCompleted: number;
  currentStreak: number;
  longestStreak: number;
  totalBadges: number;
  globalRank?: number;
  weeklyXp: number;
  todayXp: number;
  averageScore: number; // Điểm trung bình các bài tập
  completionRate: number; // % bài tập AC/Total submissions
}

export class LearningPathRecommendationDto {
  pathId: number;
  pathName: string;
  description: string;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  estimatedHours: number;
  totalLessons: number;
  totalExercises: number;
  enrolledUsers: number;
  averageRating: number;
  thumbnailUrl?: string;
  reason: string; // Lý do gợi ý
  matchScore: number; // 0-100, độ phù hợp
}

export class NotificationDto {
  notificationId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export class RecentActivityDto {
  activityType: string;
  description: string;
  timestamp: Date;
  xpEarned?: number;
  relatedId?: number;
  relatedType?: string;
}

export class UpcomingChallengeDto {
  challengeId: number;
  challengeName: string;
  challengeType: string;
  difficulty: string;
  progress: number; // 0-100
  requirementValue: number;
  currentValue: number;
  xpReward: number;
  deadline?: Date;
  isExpiringSoon: boolean;
}

export class DailyGoalDto {
  goalType: string;
  targetValue: number;
  currentValue: number;
  progress: number; // 0-100
  isCompleted: boolean;
  xpReward: number;
}

export class DashboardResponseDto {
  userInfo: UserInfoDto;
  continueLearning: ContinueLearningDto | null;
  quickStats: QuickStatsDto;
  recommendations: LearningPathRecommendationDto[];
  notifications: NotificationDto[];
  recentActivities: RecentActivityDto[];
  upcomingChallenges: UpcomingChallengeDto[];
  dailyGoals: DailyGoalDto[];
  weeklyProgress: WeeklyProgressDto;
}

export class WeeklyProgressFilterDto {
  period: 'this_week' | 'last_week';
}

export class DailyProgressDto {
  date: Date;
  xpEarned: number;
  exercisesCompleted: number;
  timeSpentMinutes: number;
  lessonsCompleted: number; // ← THÊM
}

export class WeeklyProgressDto {
  periodStart: Date;
  periodEnd: Date;
  dailyProgress: DailyProgressDto[];
  totalXp: number;
  totalExercises: number;
  totalLessons: number; // ← THÊM
  averageXpPerDay: number;
  weeklyRank?: number;
  period: 'this_week' | 'last_week';
}
