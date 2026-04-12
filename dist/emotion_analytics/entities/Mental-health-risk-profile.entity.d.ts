export declare const decimalTransformer: {
    to: (value?: number) => number;
    from: (value?: string | null) => number;
};
export declare enum RiskLevel {
    LOW = "low",
    MODERATE = "moderate",
    HIGH = "high",
    SEVERE = "severe"
}
export declare class MentalHealthRiskProfile {
    id: string;
    userId: string;
    overallRiskLevel: RiskLevel;
    riskScore: number;
    stressRisk: number;
    burnoutRisk: number;
    engagementRisk: number;
    stabilityRisk: number;
    mentalHealthTrend7d: number;
    mentalHealthTrend30d: number;
    focusTrend7d: number;
    stressTrend7d: number;
    sessionsLast7d: number;
    sessionsLast30d: number;
    avgSessionDurationMinutes: number;
    abandonedSessionsRate: number;
    hasConsistentStruggle: boolean;
    hasDecliningPattern: boolean;
    hasIrregularSchedule: boolean;
    hasExcessiveStudy: boolean;
    daysSinceLastPositiveSession: number | null;
    consecutiveNegativeSessions: number;
    totalCriticalAlerts: number;
    unresolvedAlertsCount: number;
    lastAlertAt: Date | null;
    activeRecommendations: string[] | null;
    interventionNeeded: boolean;
    lastCalculatedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
