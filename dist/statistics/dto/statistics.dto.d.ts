export declare class LearningStatsDto {
    totalXp: number;
    weeklyXp: number;
    todayXp: number;
    level: number;
    nextLevelXp: number;
    progressToNextLevel: number;
    lessonsCompleted: number;
    lessonsInProgress: number;
    exercisesCompleted: number;
    exercisesInProgress: number;
    quizzesCompleted: number;
    averageScore: number;
    totalSubmissions: number;
    acceptedSubmissions: number;
    acceptanceRate: number;
}
export declare class TimeStatsDto {
    totalTimeSpentMinutes: number;
    averageDailyMinutes: number;
    mostProductiveHour: number;
    studyStreak: {
        current: number;
        longest: number;
        lastActivityDate: Date;
    };
    activeDaysThisWeek: number;
    activeDaysThisMonth: number;
}
export declare class PerformanceStatsDto {
    byDifficulty: {
        easy: {
            total: number;
            solved: number;
            averageScore: number;
        };
        medium: {
            total: number;
            solved: number;
            averageScore: number;
        };
        hard: {
            total: number;
            solved: number;
            averageScore: number;
        };
    };
    bySection: Array<{
        sectionId: number;
        sectionName: string;
        totalExercises: number;
        completedExercises: number;
        averageScore: number;
        completionRate: number;
    }>;
    recentPerformance: Array<{
        date: Date;
        exercisesSolved: number;
        averageScore: number;
        totalXp: number;
    }>;
}
export declare class ComparisonStatsDto {
    userRank: {
        global: number;
        weekly: number;
        percentile: number;
    };
    comparisonWithAverage: {
        xpDifference: number;
        exercisesDifference: number;
        streakDifference: number;
    };
    topPerformers: Array<{
        userId: number;
        username: string;
        totalXp: number;
        rank: number;
    }>;
}
export declare class WeeklyActivityDto {
    weekStart: Date;
    weekEnd: Date;
    dailyActivities: Array<{
        date: Date;
        dayOfWeek: string;
        xpEarned: number;
        exercisesCompleted: number;
        lessonsCompleted: number;
        timeSpentMinutes: number;
    }>;
    weeklyTotals: {
        totalXp: number;
        totalExercises: number;
        totalLessons: number;
        totalTimeMinutes: number;
    };
}
export declare class MonthlyProgressDto {
    month: string;
    year: number;
    weeklyBreakdown: Array<{
        weekNumber: number;
        xpEarned: number;
        exercisesCompleted: number;
    }>;
    monthlyTotals: {
        totalXp: number;
        totalExercises: number;
        totalLessons: number;
    };
    comparisonWithLastMonth: {
        xpGrowth: number;
        exercisesGrowth: number;
    };
}
export declare class ActivityStatsDto {
    totalSessions: number;
    activeDaysTotal: number;
    activeDaysThisWeek: number;
    activeDaysThisMonth: number;
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: Date;
    mostActiveDay: string;
    mostActiveHour: number;
    peakActivityTime: string;
    avgSubmissionsPerDay: number;
    avgSubmissionsPerSession: number;
    mostProductiveDay: {
        date: Date;
        submissions: number;
        xpEarned: number;
    };
    consecutiveActiveDays: number;
    weekendActivity: number;
    weekdayActivity: number;
    heatmap: Array<{
        week: number;
        day: number;
        count: number;
    }>;
    peakHours: Array<{
        hour: string;
        value: number;
    }>;
    activeDaysDist: Array<{
        name: string;
        value: number;
    }>;
    recentSubmissions: Array<{
        date: string;
        exercises: number;
        lessons: number;
        xp: number;
        status: 'best' | 'hot' | 'normal' | 'low';
    }>;
}
