export declare enum PeriodType {
    WEEK = "week",
    MONTH = "month"
}
export declare enum TrendDirection {
    IMPROVING = "improving",
    STABLE = "stable",
    DECLINING = "declining"
}
export declare class EmotionUserTrend {
    id: string;
    userId: string;
    periodType: PeriodType;
    periodStart: Date;
    periodEnd: Date;
    totalSessions: number;
    totalDurationMinutes: number;
    avgMentalHealth: number;
    avgFocus: number;
    avgStress: number;
    overallEmotionDistribution: {
        negative: number;
        neutral: number;
        positive: number;
    };
    bestSessionId: string | null;
    worstSessionId: string | null;
    mentalHealthTrend: TrendDirection | null;
    focusTrend: TrendDirection | null;
    createdAt: Date;
    updatedAt: Date;
}
