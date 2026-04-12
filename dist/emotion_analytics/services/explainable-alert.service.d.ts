export interface ExplainableAlert {
    alertId: string;
    alertType: string;
    severity: string;
    riskScore: number;
    confidence: number;
    explanation: {
        summary: string;
        triggerFactors: {
            factor: string;
            value: number | string;
            threshold: number | string;
            contribution: number;
            severity: 'critical' | 'high' | 'medium' | 'low';
            explanation: string;
        }[];
        timeline: {
            date: string;
            event: string;
            impact: string;
        }[];
    };
    projection: {
        ifNoIntervention: {
            estimatedDays: number;
            projectedRiskScore: number;
            likelihood: 'very_high' | 'high' | 'moderate' | 'low';
            description: string;
        };
        ifIntervention: {
            estimatedDays: number;
            projectedRiskScore: number;
            likelihood: 'very_high' | 'high' | 'moderate' | 'low';
            description: string;
        };
    };
    transparency: {
        dataSource: 'real' | 'demo' | 'mixed';
        dataPeriod: {
            start: Date;
            end: Date;
        };
        sessionsAnalyzed: number;
        algorithmVersion: string;
        lastUpdated: Date;
    };
}
export declare class ExplainableAlertService {
    private readonly logger;
    generateExplainableAlert(alertId: string, alertType: string, severity: string, riskScore: number, signals: any[], temporalContext: any, metadata: {
        userId: string;
        dataPeriod: {
            start: Date;
            end: Date;
        };
        sessionsAnalyzed: number;
        dataSource: 'real' | 'demo' | 'mixed';
    }): ExplainableAlert;
    private generateSummary;
    private explainTriggerFactors;
    private translateFactorName;
    private determineSeverityLevel;
    private generateFactorExplanation;
    private buildTimeline;
    private generateProjection;
    private translateLikelihood;
    private calculateConfidence;
}
