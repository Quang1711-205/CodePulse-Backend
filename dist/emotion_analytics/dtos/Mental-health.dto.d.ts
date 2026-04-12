import { AlertStatus } from '../entities/Mentals-healths-alert.entity';
export declare class GetAlertsQueryDto {
    status?: AlertStatus;
    limit?: number;
}
export declare class GetInterventionsQueryDto {
    limit?: number;
}
export declare class SubmitInterventionFeedbackDto {
    rating: number;
    feedback?: string;
}
export declare class RiskComponentDto {
    stress: number;
    burnout: number;
    engagement: number;
    stability: number;
}
export declare class TrendDto {
    mentalHealth7d: number;
    mentalHealth30d: number;
    focus7d: number;
    stress7d: number;
}
export declare class PatternFlagsDto {
    consistentStruggle: boolean;
    decliningPattern: boolean;
    irregularSchedule: boolean;
    excessiveStudy: boolean;
}
export declare class ActivityMetricsDto {
    sessionsLast7d: number;
    sessionsLast30d: number;
    avgSessionMinutes: number;
    abandonedRate: number;
}
export declare class RiskProfileResponseDto {
    overallRiskLevel: string;
    riskScore: number;
    components: RiskComponentDto;
    trends: TrendDto;
    flags: PatternFlagsDto;
    activity: ActivityMetricsDto;
    recommendations: string[];
    interventionNeeded: boolean;
    lastCalculated: Date;
}
export declare class AlertRecommendationDto {
    priority: string;
    action: string;
    description: string;
    resources?: Array<{
        type: string;
        url: string;
        title: string;
    }>;
}
export declare class AlertItemDto {
    id: string;
    sessionId?: string;
    type: string;
    severity: string;
    status: string;
    message: string;
    recommendations: AlertRecommendationDto[];
    riskScore: number;
    detectedAt: Date;
    acknowledgedAt?: Date;
    resolvedAt?: Date;
}
export declare class InterventionContentDto {
    title?: string;
    description?: string;
    actions?: string[];
    resources?: Array<{
        type: string;
        url: string;
        title: string;
    }>;
}
export declare class InterventionItemDto {
    id: string;
    alertId?: string;
    type: string;
    status: string;
    message: string;
    content: InterventionContentDto;
    deliveryChannel: string;
    createdAt: Date;
    viewedAt?: Date;
    engagedAt?: Date;
    completedAt?: Date;
    effectivenessRating?: number;
}
export declare class MentalHealthDashboardResponseDto {
    riskProfile: RiskProfileResponseDto | null;
    activeAlerts: {
        count: number;
        critical: number;
        warning: number;
        alerts: AlertItemDto[];
    };
    recentInterventions: InterventionItemDto[];
}
export declare class InterventionEffectivenessResponseDto {
    totalSent: number;
    viewedRate: number;
    engagedRate: number;
    completedRate: number;
    avgRating: number;
}
export declare class HighRiskUserDto {
    userId: string;
    riskLevel: string;
    riskScore: number;
    unresolvedAlertsCount: number;
    interventionNeeded: boolean;
    lastAlertAt?: Date;
}
export declare class SystemHealthMetricsDto {
    totalUsers: number;
    highRiskUsers: number;
    activeAlertsCount: number;
    interventionsSent24h: number;
    avgInterventionEngagement: number;
}
