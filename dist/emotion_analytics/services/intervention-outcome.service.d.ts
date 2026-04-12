import { Repository } from 'typeorm';
import { EmotionSession } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { InterventionLog } from '../entities/Intervention-log.entity';
export interface InterventionOutcome {
    interventionId: string;
    userId: string;
    interventionType: string;
    interventionDate: Date;
    before: {
        period: {
            start: Date;
            end: Date;
        };
        sessionsCount: number;
        avgMentalHealth: number;
        avgStress: number;
        avgFocus: number;
        abandonmentRate: number;
    };
    after: {
        period: {
            start: Date;
            end: Date;
        };
        sessionsCount: number;
        avgMentalHealth: number;
        avgStress: number;
        avgFocus: number;
        abandonmentRate: number;
    };
    impact: {
        mentalHealthChange: number;
        mentalHealthChangePercent: number;
        stressChange: number;
        stressChangePercent: number;
        focusChange: number;
        focusChangePercent: number;
        abandonmentChange: number;
        isPositiveOutcome: boolean;
    };
    effectiveness: 'highly_effective' | 'effective' | 'moderate' | 'ineffective';
    confidence: number;
    dataSource: 'real' | 'demo';
    notes: string;
}
export declare class InterventionOutcomeService {
    private readonly sessionRepo;
    private readonly summaryRepo;
    private readonly interventionRepo;
    private readonly logger;
    constructor(sessionRepo: Repository<EmotionSession>, summaryRepo: Repository<EmotionSessionSummary>, interventionRepo: Repository<InterventionLog>);
    measureInterventionOutcome(interventionId: string): Promise<InterventionOutcome>;
    private calculatePeriodMetrics;
    private determinePositiveOutcome;
    private determineEffectiveness;
    private calculateConfidence;
    private createDemoOutcome;
    getInterventionEffectivenessSummary(userId: string): Promise<{
        totalInterventions: number;
        completedInterventions: number;
        effectivenessBreakdown: {
            highly_effective: number;
            effective: number;
            moderate: number;
            ineffective: number;
        };
        avgImpact: {
            mentalHealthChange: number;
            stressChange: number;
            focusChange: number;
        };
        dataQuality: {
            realDataCount: number;
            demoDataCount: number;
            realDataPercent: number;
        };
    }>;
}
