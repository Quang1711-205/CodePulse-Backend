import { Repository } from 'typeorm';
import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
import { EmotionSession } from '../entities/emotion-session.entity';
import { MentalHealthAlert } from '../entities/Mentals-healths-alert.entity';
export interface BaselineComparison {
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
}
export declare class RiskProfileService {
    private readonly profileRepo;
    private readonly sessionRepo;
    private readonly alertRepo;
    private readonly logger;
    private readonly STRESS_LEVELS;
    private readonly BURNOUT_LEVELS;
    private readonly ENGAGEMENT;
    constructor(profileRepo: Repository<MentalHealthRiskProfile>, sessionRepo: Repository<EmotionSession>, alertRepo: Repository<MentalHealthAlert>);
    calculateRiskProfile(userId: string): Promise<MentalHealthRiskProfile>;
    private calculateStressRiskFixed;
    private calculateBurnoutRiskFixed;
    private calculateEngagementRiskFixed;
    private calculateStabilityRiskFixed;
    private calculateMentalHealthTrendFixed;
    private calculateFocusTrendFixed;
    private calculateStressTrendFixed;
    private detectConsistentStruggleFixed;
    private detectIrregularScheduleFixed;
    private detectExcessiveStudyFixed;
    private countConsecutiveNegativeSessionsFixed;
    private determineRiskLevelFixed;
    private generateRecommendationsFixed;
    private createMinimalProfile;
    private calculateVariance;
    private sigmoidScore;
    getUserRiskProfile(userId: string): Promise<MentalHealthRiskProfile | null>;
    getHighRiskUsers(): Promise<MentalHealthRiskProfile[]>;
    getBaselineComparison(userId: string): Promise<BaselineComparison>;
    private calculateAverageMetrics;
    private getDeviationStatus;
    private getStressDeviationStatus;
    private getStabilityDeviationStatus;
    private getFrequencyDeviationStatus;
    private generateBaselineInsights;
    private generateBaselineRecommendations;
}
