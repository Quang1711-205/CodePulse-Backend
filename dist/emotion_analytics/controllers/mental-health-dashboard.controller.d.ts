import { MentalHealthDashboardService } from '../services/mental-health-dashboard.service';
import { EmotionSummaryService } from '../services/emotion-summary.service';
import { RiskProfileService } from '../services/Risk-profile.service';
export declare class MentalHealthDashboardController {
    private readonly dashboardService;
    private readonly summaryService;
    private readonly riskProfileService;
    constructor(dashboardService: MentalHealthDashboardService, summaryService: EmotionSummaryService, riskProfileService: RiskProfileService);
    getDashboard(userId: string): Promise<{
        dataQuality: string;
        warning: string;
        current: {
            riskScore: number;
            mood: number;
            stress: number;
            focus: number;
            timestamp: string;
        };
        historical: ({
            date: string;
            riskScore: number;
            mood: number;
            type: string;
            stress?: undefined;
            focus?: undefined;
        } | {
            date: string;
            riskScore: number;
            mood: number;
            stress: number;
            focus: number;
            type: string;
        })[];
        predictions: any[];
        thresholds: {
            warning: number;
            danger: number;
        };
        trends: {
            week: {
                change: number;
                direction: string;
            };
            month: {
                change: number;
                direction: string;
            };
        };
        riskProfile: {
            level: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            score: number;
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
            activity: {
                sessionsLast7d: number;
                sessionsLast30d: number;
                avgSessionMinutes: number;
                abandonedRate: number;
            };
            flags: {
                consistentStruggle: boolean;
                decliningPattern: boolean;
                irregularSchedule: boolean;
                excessiveStudy: boolean;
            };
            interventionNeeded: boolean;
            recommendations: string[];
        };
        activeAlerts: {
            count: number;
            critical: number;
            warning: number;
            info: number;
            alerts: {
                id: string;
                type: import("../entities/Mentals-healths-alert.entity").AlertType;
                severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                status: import("../entities/Mentals-healths-alert.entity").AlertStatus;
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
            createdAt: Date;
            viewedAt: Date;
            effectivenessRating: number;
        }[];
    } | {
        dataQuality: string;
        current: {
            riskScore: number;
            mood: number;
            stress: number;
            focus: number;
            timestamp: string;
        };
        historical: ({
            date: string;
            riskScore: number;
            mood: number;
            type: string;
            stress?: undefined;
            focus?: undefined;
        } | {
            date: string;
            riskScore: number;
            mood: number;
            stress: number;
            focus: number;
            type: string;
        })[];
        predictions: any[];
        thresholds: {
            warning: number;
            danger: number;
        };
        trends: {
            week: {
                change: number;
                direction: string;
            };
            month: {
                change: number;
                direction: string;
            };
        };
        riskProfile: {
            level: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            score: number;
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
            activity: {
                sessionsLast7d: number;
                sessionsLast30d: number;
                avgSessionMinutes: number;
                abandonedRate: number;
            };
            flags: {
                consistentStruggle: boolean;
                decliningPattern: boolean;
                irregularSchedule: boolean;
                excessiveStudy: boolean;
            };
            interventionNeeded: boolean;
            recommendations: string[];
        };
        activeAlerts: {
            count: number;
            critical: number;
            warning: number;
            info: number;
            alerts: {
                id: string;
                type: import("../entities/Mentals-healths-alert.entity").AlertType;
                severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                status: import("../entities/Mentals-healths-alert.entity").AlertStatus;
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
            createdAt: Date;
            viewedAt: Date;
            effectivenessRating: number;
        }[];
    }>;
    getPredictions(userId: string, days?: number): Promise<{
        predictions: any[];
        canPredict: boolean;
        message: string;
        suggestion: string;
        dataQuality?: undefined;
    } | {
        predictions: any[];
        canPredict: boolean;
        dataQuality: string;
        message?: undefined;
        suggestion?: undefined;
    }>;
    getRealtimeMetrics(userId: string): Promise<{
        focus: {
            value: number;
            trend: string;
            lastUpdate: string;
        };
        stress: {
            value: number;
            trend: string;
            lastUpdate: string;
        };
        mood: {
            value: number;
            trend: string;
            lastUpdate: string;
        };
        alerts: any[];
    }>;
    getBenchmark(userId: string): Promise<{
        available: boolean;
        message: string;
    } | {
        user: {
            riskScore: number;
            studyHours: number;
            burnoutRisk: number;
        };
        benchmark: {
            riskScore: {
                avg: number;
                percentile: number;
            };
            studyHours: {
                avg: number;
                percentile: number;
            };
            burnoutRisk: {
                avg: number;
                percentile: number;
            };
        };
        insights: string[];
        available: boolean;
        message?: undefined;
    }>;
    getWeeklyReport(userId: string): Promise<import("../services/emotion-summary.service").WeeklyReport>;
    getBaselineComparison(userId: string): Promise<import("../services/Risk-profile.service").BaselineComparison | {
        suggestion: string;
        userId: string;
        hasBaseline: boolean;
        message?: string;
        baselinePeriod?: {
            startDate: string;
            endDate: string;
            sessionsUsed: number;
        };
        currentPeriod?: {
            startDate: string;
            endDate: string;
            sessionsUsed: number;
        };
        comparison: {
            mentalHealth: {
                current: number;
                baseline: number;
                deviation: number;
                deviationPercent: number;
                status: string;
            };
            focus: {
                current: number;
                baseline: number;
                deviation: number;
                deviationPercent: number;
                status: string;
            };
            stress: {
                current: number;
                baseline: number;
                deviation: number;
                deviationPercent: number;
                status: string;
            };
            emotionalStability: {
                current: number;
                baseline: number;
                deviation: number;
                status: string;
            };
            sessionFrequency: {
                current: number;
                baseline: number;
                deviation: number;
                status: string;
            };
        } | null;
        insights?: string[];
        recommendations?: string[];
        calculatedAt?: string;
    }>;
}
