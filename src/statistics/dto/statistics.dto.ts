export class LearningStatsDto {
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

export class TimeStatsDto {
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

export class PerformanceStatsDto {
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

export class ComparisonStatsDto {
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

export class WeeklyActivityDto {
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

export class MonthlyProgressDto {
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