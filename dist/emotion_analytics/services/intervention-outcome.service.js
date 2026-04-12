"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var InterventionOutcomeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InterventionOutcomeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_session_summary_entity_1 = require("../entities/emotion-session-summary.entity");
const Intervention_log_entity_1 = require("../entities/Intervention-log.entity");
let InterventionOutcomeService = InterventionOutcomeService_1 = class InterventionOutcomeService {
    constructor(sessionRepo, summaryRepo, interventionRepo) {
        this.sessionRepo = sessionRepo;
        this.summaryRepo = summaryRepo;
        this.interventionRepo = interventionRepo;
        this.logger = new common_1.Logger(InterventionOutcomeService_1.name);
    }
    async measureInterventionOutcome(interventionId) {
        this.logger.log(`[OUTCOME] Measuring intervention ${interventionId}`);
        const intervention = await this.interventionRepo.findOne({
            where: { id: interventionId },
        });
        if (!intervention) {
            throw new Error(`Intervention ${interventionId} not found`);
        }
        const interventionDate = intervention.createdAt;
        const userId = intervention.userId;
        const beforeStart = new Date(interventionDate.getTime() - 5 * 24 * 60 * 60 * 1000);
        const beforeEnd = interventionDate;
        const afterStart = new Date(interventionDate.getTime() + 3 * 24 * 60 * 60 * 1000);
        const afterEnd = new Date(interventionDate.getTime() + 8 * 24 * 60 * 60 * 1000);
        const beforeSessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.Between)(beforeStart, beforeEnd),
            },
            relations: ['summary'],
        });
        const afterSessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.Between)(afterStart, afterEnd),
            },
            relations: ['summary'],
        });
        this.logger.debug(`[OUTCOME] Before: ${beforeSessions.length} sessions | After: ${afterSessions.length} sessions`);
        if (beforeSessions.length < 1 || afterSessions.length < 1) {
            this.logger.warn(`[OUTCOME] Insufficient data for comparison`);
            return this.createDemoOutcome(intervention);
        }
        const beforeMetrics = this.calculatePeriodMetrics(beforeSessions);
        const afterMetrics = this.calculatePeriodMetrics(afterSessions);
        const impact = {
            mentalHealthChange: afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth,
            mentalHealthChangePercent: ((afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth) /
                (beforeMetrics.avgMentalHealth || 1)) * 100,
            stressChange: afterMetrics.avgStress - beforeMetrics.avgStress,
            stressChangePercent: ((afterMetrics.avgStress - beforeMetrics.avgStress) /
                (beforeMetrics.avgStress || 1)) * 100,
            focusChange: afterMetrics.avgFocus - beforeMetrics.avgFocus,
            focusChangePercent: ((afterMetrics.avgFocus - beforeMetrics.avgFocus) /
                (beforeMetrics.avgFocus || 1)) * 100,
            abandonmentChange: afterMetrics.abandonmentRate - beforeMetrics.abandonmentRate,
            isPositiveOutcome: this.determinePositiveOutcome(beforeMetrics, afterMetrics),
        };
        const effectiveness = this.determineEffectiveness(impact);
        const confidence = this.calculateConfidence(beforeSessions.length, afterSessions.length);
        return {
            interventionId: intervention.id,
            userId: intervention.userId,
            interventionType: intervention.interventionType,
            interventionDate,
            before: {
                period: { start: beforeStart, end: beforeEnd },
                sessionsCount: beforeSessions.length,
                ...beforeMetrics,
            },
            after: {
                period: { start: afterStart, end: afterEnd },
                sessionsCount: afterSessions.length,
                ...afterMetrics,
            },
            impact,
            effectiveness,
            confidence,
            dataSource: 'real',
            notes: `Measured from ${beforeSessions.length} before and ${afterSessions.length} after sessions`,
        };
    }
    calculatePeriodMetrics(sessions) {
        const summaries = sessions
            .map(s => s.summary)
            .filter(s => s !== null);
        if (summaries.length === 0) {
            return {
                avgMentalHealth: 50,
                avgStress: 50,
                avgFocus: 50,
                abandonmentRate: 0,
            };
        }
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        const abandonedCount = sessions.filter(s => s.status === emotion_session_entity_1.SessionStatus.ABANDONED).length;
        const abandonmentRate = sessions.length > 0
            ? abandonedCount / sessions.length
            : 0;
        return {
            avgMentalHealth: Number(avgMentalHealth.toFixed(1)),
            avgStress: Number(avgStress.toFixed(1)),
            avgFocus: Number(avgFocus.toFixed(1)),
            abandonmentRate: Number(abandonmentRate.toFixed(3)),
        };
    }
    determinePositiveOutcome(before, after) {
        const improvements = [
            after.avgMentalHealth > before.avgMentalHealth,
            after.avgStress < before.avgStress,
            after.avgFocus > before.avgFocus,
            after.abandonmentRate < before.abandonmentRate,
        ].filter(Boolean).length;
        return improvements >= 2;
    }
    determineEffectiveness(impact) {
        if (!impact.isPositiveOutcome) {
            return 'ineffective';
        }
        const mhImprovement = Math.max(0, impact.mentalHealthChange);
        const stressReduction = Math.max(0, -impact.stressChange);
        const focusImprovement = Math.max(0, impact.focusChange);
        const compositeScore = mhImprovement * 0.4 +
            stressReduction * 0.3 +
            focusImprovement * 0.3;
        if (compositeScore >= 15) {
            return 'highly_effective';
        }
        else if (compositeScore >= 8) {
            return 'effective';
        }
        else {
            return 'moderate';
        }
    }
    calculateConfidence(beforeCount, afterCount) {
        const dataQuality = Math.min((beforeCount + afterCount) / 6, 1);
        const baseConfidence = 60;
        const confidence = baseConfidence + (dataQuality * 35);
        return Math.round(Math.max(50, Math.min(95, confidence)));
    }
    createDemoOutcome(intervention) {
        this.logger.warn(`[OUTCOME] Using DEMO DATA for intervention ${intervention.id}`);
        const interventionDate = intervention.createdAt;
        const beforeStart = new Date(interventionDate.getTime() - 5 * 24 * 60 * 60 * 1000);
        const beforeEnd = interventionDate;
        const afterStart = new Date(interventionDate.getTime() + 3 * 24 * 60 * 60 * 1000);
        const afterEnd = new Date(interventionDate.getTime() + 8 * 24 * 60 * 60 * 1000);
        return {
            interventionId: intervention.id,
            userId: intervention.userId,
            interventionType: intervention.interventionType,
            interventionDate,
            before: {
                period: { start: beforeStart, end: beforeEnd },
                sessionsCount: 3,
                avgMentalHealth: 45,
                avgStress: 68,
                avgFocus: 42,
                abandonmentRate: 0.35,
            },
            after: {
                period: { start: afterStart, end: afterEnd },
                sessionsCount: 4,
                avgMentalHealth: 58,
                avgStress: 52,
                avgFocus: 55,
                abandonmentRate: 0.22,
            },
            impact: {
                mentalHealthChange: 13,
                mentalHealthChangePercent: 28.9,
                stressChange: -16,
                stressChangePercent: -23.5,
                focusChange: 13,
                focusChangePercent: 31.0,
                abandonmentChange: -0.13,
                isPositiveOutcome: true,
            },
            effectiveness: 'effective',
            confidence: 70,
            dataSource: 'demo',
            notes: '⚠️ DEMO DATA: Insufficient real data. Values are simulated.',
        };
    }
    async getInterventionEffectivenessSummary(userId) {
        const interventions = await this.interventionRepo.find({
            where: {
                userId,
                status: Intervention_log_entity_1.InterventionStatus.COMPLETED,
            },
            order: { createdAt: 'DESC' },
        });
        if (interventions.length === 0) {
            return {
                totalInterventions: 0,
                completedInterventions: 0,
                effectivenessBreakdown: {
                    highly_effective: 0,
                    effective: 0,
                    moderate: 0,
                    ineffective: 0,
                },
                avgImpact: {
                    mentalHealthChange: 0,
                    stressChange: 0,
                    focusChange: 0,
                },
                dataQuality: {
                    realDataCount: 0,
                    demoDataCount: 0,
                    realDataPercent: 0,
                },
            };
        }
        const outcomes = await Promise.all(interventions.map(i => this.measureInterventionOutcome(i.id)));
        const effectivenessBreakdown = {
            highly_effective: outcomes.filter(o => o.effectiveness === 'highly_effective').length,
            effective: outcomes.filter(o => o.effectiveness === 'effective').length,
            moderate: outcomes.filter(o => o.effectiveness === 'moderate').length,
            ineffective: outcomes.filter(o => o.effectiveness === 'ineffective').length,
        };
        const avgImpact = {
            mentalHealthChange: outcomes.reduce((sum, o) => sum + o.impact.mentalHealthChange, 0) / outcomes.length,
            stressChange: outcomes.reduce((sum, o) => sum + o.impact.stressChange, 0) / outcomes.length,
            focusChange: outcomes.reduce((sum, o) => sum + o.impact.focusChange, 0) / outcomes.length,
        };
        const realDataCount = outcomes.filter(o => o.dataSource === 'real').length;
        const demoDataCount = outcomes.filter(o => o.dataSource === 'demo').length;
        return {
            totalInterventions: interventions.length,
            completedInterventions: outcomes.length,
            effectivenessBreakdown,
            avgImpact: {
                mentalHealthChange: Number(avgImpact.mentalHealthChange.toFixed(1)),
                stressChange: Number(avgImpact.stressChange.toFixed(1)),
                focusChange: Number(avgImpact.focusChange.toFixed(1)),
            },
            dataQuality: {
                realDataCount,
                demoDataCount,
                realDataPercent: Number(((realDataCount / outcomes.length) * 100).toFixed(1)),
            },
        };
    }
};
exports.InterventionOutcomeService = InterventionOutcomeService;
exports.InterventionOutcomeService = InterventionOutcomeService = InterventionOutcomeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary, 'emotionDB')),
    __param(2, (0, typeorm_1.InjectRepository)(Intervention_log_entity_1.InterventionLog, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], InterventionOutcomeService);
//# sourceMappingURL=intervention-outcome.service.js.map