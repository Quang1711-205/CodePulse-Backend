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







export class ActivityStatsDto {
  // Tổng quan hoạt động
  totalSessions: number;           // Tổng số lần truy cập
  activeDaysTotal: number;         // Tổng số ngày có hoạt động
  activeDaysThisWeek: number;      // Số ngày active tuần này
  activeDaysThisMonth: number;     // Số ngày active tháng này
  
  // Chuỗi hoạt động
  currentStreak: number;           // Chuỗi hiện tại
  longestStreak: number;           // Chuỗi dài nhất
  lastActivityDate: Date;          // Lần active cuối
  
  // Phân tích theo thời gian
  mostActiveDay: string;           // Thứ nào active nhất
  mostActiveHour: number;          // Giờ nào active nhất
  peakActivityTime: string;        // Khung giờ vàng (Buổi sáng / Buổi chiều...)

  // Submission patterns
  avgSubmissionsPerDay: number;    
  avgSubmissionsPerSession: number; 
  mostProductiveDay: {
    date: Date;
    submissions: number;
    xpEarned: number;
  };
  
  // Engagement metrics
  consecutiveActiveDays: number;   
  weekendActivity: number;         
  weekdayActivity: number;         

  // ==================== 4 FIELD MỚI CHO FRONTEND ====================
  
  /** Bản đồ hoạt động 26 tuần (Heatmap) */
  heatmap: Array<{
    week: number;
    day: number;     // 0 = CN, 1 = T2, ..., 6 = T7
    count: number;
  }>;

  /** Giờ học cao điểm (24 giờ) */
  peakHours: Array<{
    hour: string;    // ví dụ: "08:00"
    value: number;
  }>;

  /** Phân bố hoạt động theo ngày trong tuần */
  activeDaysDist: Array<{
    name: string;    // "Thứ 2", "Thứ 3", ...
    value: number;
  }>;

  /** Submissions 7 ngày gần nhất */
  recentSubmissions: Array<{
    date: string;       // YYYY-MM-DD
    exercises: number;
    lessons: number;
    xp: number;
    status: 'best' | 'hot' | 'normal' | 'low';
  }>;
}