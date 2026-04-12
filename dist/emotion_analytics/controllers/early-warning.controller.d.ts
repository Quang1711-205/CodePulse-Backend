import { EarlyWarningService } from '../services/early-warning.service';
import { InterventionOutcomeService } from '../services/intervention-outcome.service';
import { ExplainableAlertService } from '../services/explainable-alert.service';
export declare class EarlyWarningController {
    private readonly earlyWarningService;
    private readonly interventionOutcomeService;
    private readonly explainableAlertService;
    constructor(earlyWarningService: EarlyWarningService, interventionOutcomeService: InterventionOutcomeService, explainableAlertService: ExplainableAlertService);
    getExplainableAlert(userId: string): Promise<{
        data: import("../services/explainable-alert.service").ExplainableAlert;
    }>;
    getInterventionEffectiveness(userId: string): Promise<{
        data: {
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
            effectiveness: string;
            confidence: number;
            dataSource: string;
            notes: string;
        };
    }>;
    getPersonalBaseline(userId: string): Promise<{
        data: import("../services/early-warning.service").PersonalBaseline;
    }>;
    checkEarlyWarning(userId: string): Promise<{
        data: import("../services/early-warning.service").EarlyWarningResult;
    }>;
}
