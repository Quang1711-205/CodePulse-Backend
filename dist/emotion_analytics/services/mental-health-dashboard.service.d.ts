import { Repository } from 'typeorm';
import { EmotionSession } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { MentalHealthAlert, AlertStatus } from '../entities/Mentals-healths-alert.entity';
import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';
import { RiskProfileService } from './Risk-profile.service';
import { AlertDetectionService } from './Alert_detection.service';
import { InterventionService } from './Intervention.service';
export declare class MentalHealthDashboardService {
    private readonly sessionRepo;
    private readonly summaryRepo;
    private readonly alertRepo;
    private readonly profileRepo;
    private readonly interventionRepo;
    private readonly riskProfileService;
    private readonly alertDetectionService;
    private readonly interventionService;
    private readonly logger;
    private readonly PREDICTION_CONFIG;
    constructor(sessionRepo: Repository<EmotionSession>, summaryRepo: Repository<EmotionSessionSummary>, alertRepo: Repository<MentalHealthAlert>, profileRepo: Repository<MentalHealthRiskProfile>, interventionRepo: Repository<InterventionLog>, riskProfileService: RiskProfileService, alertDetectionService: AlertDetectionService, interventionService: InterventionService);
    getDashboardOverview(userId: string): Promise<{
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
                status: AlertStatus;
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
            status: InterventionStatus;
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
    getPredictions(userId: string, days?: number): Promise<any[]>;
    private calculatePredictionsFixed;
    private calculateExponentialTrend;
    private calculateRiskScoreFromSummary;
    private identifyRiskFactorsFixed;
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
    getBenchmarkComparison(userId: string): Promise<{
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
    }>;
    private buildHistoricalDataFixed;
    private categorizeAlerts;
    private calculateCurrentMood;
    private calculateCurrentFocus;
    private calculatePercentile;
    private clamp;
}
