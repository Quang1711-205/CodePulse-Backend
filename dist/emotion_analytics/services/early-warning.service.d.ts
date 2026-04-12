import { Repository } from 'typeorm';
import { EmotionSession } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
export interface EarlyWarningResult {
    userId: string;
    earlyWarning: boolean;
    riskLevel: 'low' | 'moderate' | 'high' | 'critical';
    confidence: number;
    estimatedLeadTime: number;
    signals: {
        name: string;
        current: number;
        baseline: number;
        deviation: number;
        deviationPercent: number;
        isAnomalous: boolean;
        weight: number;
    }[];
    temporalContext: {
        isNewPattern: boolean;
        isPersistent: boolean;
        trendDirection: 'improving' | 'stable' | 'declining';
        daysObserved: number;
    };
    recommendation: string;
    calculatedAt: Date;
}
export interface PersonalBaseline {
    userId: string;
    periodStart: Date;
    periodEnd: Date;
    sessionsUsed: number;
    metrics: {
        avgSessionsPerWeek: number;
        avgSessionDuration: number;
        abandonmentRate: number;
        avgMentalHealth: number;
        avgStress: number;
        avgFocus: number;
    };
    calculatedAt: Date;
}
export declare class EarlyWarningService {
    private readonly sessionRepo;
    private readonly summaryRepo;
    private readonly logger;
    private readonly THRESHOLDS;
    constructor(sessionRepo: Repository<EmotionSession>, summaryRepo: Repository<EmotionSessionSummary>);
    checkEarlyWarning(userId: string): Promise<EarlyWarningResult>;
    private calculateLeadingIndicators;
    calculatePersonalBaseline(userId: string): Promise<PersonalBaseline | null>;
    private getCurrentMetrics;
    private checkTemporalContext;
    private assessRisk;
    private estimateLeadTime;
    private generateRecommendation;
    private createNoDataResult;
}
