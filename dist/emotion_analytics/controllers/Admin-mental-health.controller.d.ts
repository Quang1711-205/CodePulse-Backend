import { RiskProfileService } from '../services/Risk-profile.service';
import { Repository } from 'typeorm';
import { MentalHealthAlert } from '../entities/Mentals-healths-alert.entity';
import { InterventionLog } from '../entities/Intervention-log.entity';
export declare class AdminMentalHealthController {
    private readonly riskProfileService;
    private readonly alertRepo;
    private readonly interventionRepo;
    constructor(riskProfileService: RiskProfileService, alertRepo: Repository<MentalHealthAlert>, interventionRepo: Repository<InterventionLog>);
    getHighRiskUsers(): Promise<{
        total: number;
        users: {
            userId: string;
            riskLevel: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            riskScore: number;
            breakdown: {
                stress: number;
                burnout: number;
                engagement: number;
                stability: number;
            };
            flags: {
                consistentStruggle: boolean;
                decliningPattern: boolean;
                interventionNeeded: boolean;
            };
            alerts: {
                unresolvedCount: number;
                totalCritical: number;
                lastAlertAt: Date;
            };
            activity: {
                sessionsLast7d: number;
                daysSincePositive: number;
                consecutiveNegative: number;
            };
            lastCalculated: Date;
        }[];
    }>;
    getSystemMetrics(period?: '24h' | '7d' | '30d'): Promise<{
        period: "24h" | "7d" | "30d";
        overview: {
            highRiskUsersCount: number;
            activeAlertsCount: number;
            interventionsSent: number;
            avgInterventionEngagement: number;
        };
        alerts: {
            total: number;
            byType: Record<string, number>;
            bySeverity: Record<string, number>;
        };
        interventions: {
            total: number;
            byType: Record<string, number>;
            effectiveness: {
                viewedRate: number;
                engagedRate: number;
                completedRate: number;
            };
        };
        trends: {
            last30Days: {
                totalInterventions: number;
                avgPerDay: number;
            };
        };
    }>;
    getAlertTrends(days?: number): Promise<{
        period: string;
        totalAlerts: number;
        dailyBreakdown: any[];
    }>;
    getInterventionEffectiveness(): Promise<{
        message: string;
        period?: undefined;
        overall?: undefined;
        byType?: undefined;
    } | {
        period: string;
        overall: {
            totalInterventions: number;
            viewedRate: number;
            engagedRate: number;
            completedRate: number;
        };
        byType: Record<string, any>;
        message?: undefined;
    }>;
}
