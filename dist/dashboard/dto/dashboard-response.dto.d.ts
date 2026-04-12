export declare class UserInfoDto {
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
    progressToNextLevel: number;
}
export declare class ContinueLearningDto {
    pathId: number;
    pathTitle: string;
    pathDescription: string;
    sectionId: number;
    sectionName: string;
    lessonId: number;
    lessonTitle: string;
    lessonProgress: number;
    completedExercises: number;
    totalExercises: number;
    estimatedMinutes: number;
    lastAccessedAt: Date;
    nextExerciseId?: number;
}
export declare class QuickStatsDto {
    totalLessonsCompleted: number;
    totalExercisesCompleted: number;
    totalQuizzesCompleted: number;
    currentStreak: number;
    longestStreak: number;
    totalBadges: number;
    globalRank?: number;
    weeklyXp: number;
    todayXp: number;
    averageScore: number;
    completionRate: number;
}
export declare class LearningPathRecommendationDto {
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
    reason: string;
    matchScore: number;
}
export declare class NotificationDto {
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
export declare class RecentActivityDto {
    activityType: string;
    description: string;
    timestamp: Date;
    xpEarned?: number;
    relatedId?: number;
    relatedType?: string;
}
export declare class UpcomingChallengeDto {
    challengeId: number;
    challengeName: string;
    challengeType: string;
    difficulty: string;
    progress: number;
    requirementValue: number;
    currentValue: number;
    xpReward: number;
    deadline?: Date;
    isExpiringSoon: boolean;
}
export declare class DailyGoalDto {
    goalType: string;
    targetValue: number;
    currentValue: number;
    progress: number;
    isCompleted: boolean;
    xpReward: number;
}
export declare class DashboardResponseDto {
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
export declare class WeeklyProgressFilterDto {
    period: 'this_week' | 'last_week';
}
export declare class DailyProgressDto {
    date: Date;
    xpEarned: number;
    exercisesCompleted: number;
    timeSpentMinutes: number;
    lessonsCompleted: number;
}
export declare class WeeklyProgressDto {
    periodStart: Date;
    periodEnd: Date;
    dailyProgress: DailyProgressDto[];
    totalXp: number;
    totalExercises: number;
    totalLessons: number;
    averageXpPerDay: number;
    weeklyRank?: number;
    period: 'this_week' | 'last_week';
}
