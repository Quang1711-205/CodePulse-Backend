import { AlertDetectionService } from '../services/Alert_detection.service';
import { RiskProfileService } from '../services/Risk-profile.service';
import { InterventionService } from '../services/Intervention.service';
import { AlertStatus } from '../entities/Mentals-healths-alert.entity';
export declare class MentalHealthController {
    private readonly alertService;
    private readonly riskProfileService;
    private readonly interventionService;
    constructor(alertService: AlertDetectionService, riskProfileService: RiskProfileService, interventionService: InterventionService);
    getUserMentalHealthDashboard(userId: string): Promise<{
        riskProfile: {
            overallRiskLevel: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            riskScore: number;
            components: {
                stress: number;
                burnout: number;
                engagement: number;
                stability: number;
            };
            trends: {
                mentalHealth7d: number;
                mentalHealth30d: number;
                focus7d: number;
                stress7d: number;
            };
            flags: {
                consistentStruggle: boolean;
                decliningPattern: boolean;
                irregularSchedule: boolean;
                excessiveStudy: boolean;
            };
            activity: {
                sessionsLast7d: number;
                sessionsLast30d: number;
                avgSessionMinutes: number;
                abandonedRate: number;
            };
            recommendations: string[];
            interventionNeeded: boolean;
            lastCalculated: Date;
        };
        activeAlerts: {
            count: number;
            critical: number;
            warning: number;
            alerts: {
                id: string;
                type: import("../entities/Mentals-healths-alert.entity").AlertType;
                severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                message: string;
                riskScore: number;
                detectedAt: Date;
                recommendations: {
                    priority: "high" | "medium" | "low";
                    action: string;
                    description: string;
                    resources?: string[];
                }[];
            }[];
        };
        recentInterventions: {
            id: string;
            type: import("../entities/Intervention-log.entity").InterventionType;
            message: string;
            status: import("../entities/Intervention-log.entity").InterventionStatus;
            createdAt: Date;
        }[];
    }>;
    getUserRiskProfile(userId: string): Promise<{
        error: string;
        message: string;
        profile?: undefined;
    } | {
        profile: {
            overallRiskLevel: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            riskScore: number;
            breakdown: {
                stressRisk: number;
                burnoutRisk: number;
                engagementRisk: number;
                stabilityRisk: number;
            };
            trends: {
                mentalHealth: {
                    last7Days: number;
                    last30Days: number;
                    interpretation: string;
                };
                focus: {
                    last7Days: number;
                    interpretation: string;
                };
                stress: {
                    last7Days: number;
                    interpretation: string;
                };
            };
            activityMetrics: {
                sessionsLast7d: number;
                sessionsLast30d: number;
                avgSessionDuration: number;
                abandonedRate: number;
            };
            patterns: {
                consistentStruggle: boolean;
                decliningPattern: boolean;
                irregularSchedule: boolean;
                excessiveStudy: boolean;
                daysSincePositive: number;
                consecutiveNegative: number;
            };
            alertHistory: {
                totalCritical: number;
                unresolvedCount: number;
                lastAlertAt: Date;
            };
            recommendations: string[];
            interventionNeeded: boolean;
            lastCalculated: Date;
        };
        error?: undefined;
        message?: undefined;
    }>;
    calculateRiskProfile(userId: string): Promise<{
        success: boolean;
        message: string;
        riskLevel: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
        riskScore: number;
    }>;
    getUserAlerts(userId: string, status?: AlertStatus, limit?: number): Promise<{
        total: number;
        alerts: {
            id: string;
            sessionId: string;
            type: import("../entities/Mentals-healths-alert.entity").AlertType;
            severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
            status: AlertStatus;
            message: string;
            detailedAnalysis: string;
            metadata: {
                [key: string]: any;
                trigger_value?: number;
                threshold?: number;
                duration?: number;
                affected_sessions?: string[];
                related_metrics?: Record<string, number>;
            };
            recommendations: {
                priority: "high" | "medium" | "low";
                action: string;
                description: string;
                resources?: string[];
            }[];
            riskScore: number;
            detectedAt: Date;
            acknowledgedAt: Date;
            resolvedAt: Date;
        }[];
    }>;
    getAlertDetail(alertId: string): Promise<{
        message: string;
        alertId: string;
    }>;
    acknowledgeAlert(alertId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    resolveAlert(alertId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    dismissAlert(alertId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getUserInterventions(userId: string, limit?: number): Promise<{
        total: number;
        interventions: {
            id: string;
            alertId: string;
            type: import("../entities/Intervention-log.entity").InterventionType;
            status: import("../entities/Intervention-log.entity").InterventionStatus;
            message: string;
            content: {
                [key: string]: any;
                title?: string;
                description?: string;
                actions?: string[];
                resources?: Array<{
                    type: string;
                    url: string;
                    title: string;
                }>;
            };
            deliveryChannel: string;
            createdAt: Date;
            viewedAt: Date;
            engagedAt: Date;
            completedAt: Date;
            effectivenessRating: number;
        }[];
    }>;
    markInterventionViewed(interventionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    markInterventionEngaged(interventionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    markInterventionCompleted(interventionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    submitInterventionFeedback(interventionId: string, body: {
        rating: number;
        feedback?: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getInterventionEffectiveness(userId: string): Promise<{
        effectiveness: {
            totalSent: number;
            viewedRate: number;
            engagedRate: number;
            completedRate: number;
            avgRating: number;
        };
    }>;
    analyzePatterns(userId: string): Promise<{
        success: boolean;
        message: string;
        alertsDetected: number;
        alerts: {
            type: import("../entities/Mentals-healths-alert.entity").AlertType;
            severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
            message: string;
            riskScore: number;
        }[];
    }>;
    getBaselineComparison(userId: string): Promise<import("../services/Risk-profile.service").BaselineComparison>;
}
