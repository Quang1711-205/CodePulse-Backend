export declare class UpdateProfileDto {
    fullName?: string;
    avatarUrl?: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}
export declare class UserProfileResponseDto {
    userId: number;
    username: string;
    email: string;
    fullName: string;
    avatarUrl: string;
    totalXp: number;
    hintPoints: number;
    level: number;
    nextLevelXp: number;
    memberSince: Date;
    lastLogin: Date;
    stats: {
        totalLessonsCompleted: number;
        totalExercisesCompleted: number;
        totalQuizzesCompleted: number;
        totalBadges: number;
        currentStreak: number;
        longestStreak: number;
        globalRank: number;
        totalSubmissions: number;
        acceptedSubmissions: number;
        acceptanceRate: number;
    };
    badges: Array<{
        badgeId: number;
        badgeName: string;
        description: string;
        iconUrl: string;
        badgeType: string;
        earnedAt: Date;
    }>;
    recentAchievements: Array<{
        type: string;
        title: string;
        description: string;
        timestamp: Date;
        xpEarned: number;
    }>;
    learningPaths: Array<{
        pathId: number;
        pathName: string;
        completionPercentage: number;
        isCompleted: boolean;
        startedAt: Date;
        completedAt?: Date;
    }>;
}
export declare class UserActivityResponseDto {
    totalActivities: number;
    activities: Array<{
        activityType: string;
        description: string;
        timestamp: Date;
        metadata?: any;
    }>;
}
export declare class UserStatsResponseDto {
    overview: {
        totalXp: number;
        level: number;
        globalRank: number;
        weeklyRank: number;
    };
    learning: {
        totalLessons: number;
        completedLessons: number;
        totalExercises: number;
        completedExercises: number;
        totalQuizzes: number;
        completedQuizzes: number;
    };
    performance: {
        totalSubmissions: number;
        acceptedSubmissions: number;
        acceptanceRate: number;
        averageScore: number;
        fastestSolveTime: number;
        totalTimeSpent: number;
    };
    engagement: {
        currentStreak: number;
        longestStreak: number;
        totalLoginDays: number;
        lastLoginDate: Date;
    };
    achievements: {
        totalBadges: number;
        completedChallenges: number;
        totalComments: number;
        helpfulCommentsCount: number;
    };
}
