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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EarlyWarningController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const early_warning_service_1 = require("../services/early-warning.service");
const intervention_outcome_service_1 = require("../services/intervention-outcome.service");
const explainable_alert_service_1 = require("../services/explainable-alert.service");
let EarlyWarningController = class EarlyWarningController {
    constructor(earlyWarningService, interventionOutcomeService, explainableAlertService) {
        this.earlyWarningService = earlyWarningService;
        this.interventionOutcomeService = interventionOutcomeService;
        this.explainableAlertService = explainableAlertService;
    }
    async getExplainableAlert(userId) {
        try {
            const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
            const riskScoreMap = {
                critical: 85,
                high: 70,
                moderate: 50,
                low: 30,
            };
            const riskScore = riskScoreMap[earlyWarning.riskLevel] || 30;
            const baseline = await this.earlyWarningService['calculatePersonalBaseline'](userId);
            const explainableAlert = this.explainableAlertService.generateExplainableAlert(`alert-${userId}-${Date.now()}`, earlyWarning.earlyWarning ? 'early_warning' : 'no_warning', earlyWarning.riskLevel, riskScore, earlyWarning.signals, earlyWarning.temporalContext, {
                userId,
                dataPeriod: baseline ? {
                    start: baseline.periodStart,
                    end: baseline.periodEnd,
                } : {
                    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    end: new Date(),
                },
                sessionsAnalyzed: baseline?.sessionsUsed || 0,
                dataSource: 'real',
            });
            return {
                data: explainableAlert,
            };
        }
        catch (error) {
            console.error('Error in getExplainableAlert:', error);
            return {
                data: {
                    alertId: 'fallback',
                    alertType: 'no_data',
                    severity: 'low',
                    riskScore: 0,
                    confidence: 0,
                    explanation: {
                        summary: 'Chưa đủ dữ liệu để phân tích',
                        triggerFactors: [],
                        timeline: [],
                    },
                    projection: {
                        ifNoIntervention: {
                            estimatedDays: 0,
                            projectedRiskScore: 0,
                            likelihood: 'low',
                            description: 'Cần thêm dữ liệu',
                        },
                        ifIntervention: {
                            estimatedDays: 0,
                            projectedRiskScore: 0,
                            likelihood: 'low',
                            description: 'Cần thêm dữ liệu',
                        },
                    },
                    transparency: {
                        dataSource: 'real',
                        dataPeriod: {
                            start: new Date(),
                            end: new Date(),
                        },
                        sessionsAnalyzed: 0,
                        algorithmVersion: 'v2.0-early-warning',
                        lastUpdated: new Date(),
                    },
                },
            };
        }
    }
    async getInterventionEffectiveness(userId) {
        try {
            const summary = await this.interventionOutcomeService.getInterventionEffectivenessSummary(userId);
            if (summary.completedInterventions === 0) {
                return {
                    data: {
                        interventionId: 'demo-intervention',
                        userId: userId,
                        interventionType: 'stress_relief',
                        interventionDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                        before: {
                            period: {
                                start: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000),
                                end: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                            },
                            sessionsCount: 5,
                            avgMentalHealth: 45,
                            avgStress: 68,
                            avgFocus: 42,
                            abandonmentRate: 0.35,
                        },
                        after: {
                            period: {
                                start: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
                                end: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                            },
                            sessionsCount: 6,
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
                        notes: '⚠️ DEMO DATA: No completed interventions found. This is simulated data showing typical intervention outcomes.',
                    },
                };
            }
            const interventions = await this.interventionOutcomeService['interventionRepo'].find({
                where: {
                    userId,
                    status: 'completed',
                },
                order: { createdAt: 'DESC' },
                take: 1,
            });
            if (interventions.length > 0) {
                const outcome = await this.interventionOutcomeService.measureInterventionOutcome(interventions[0].id);
                return {
                    data: outcome,
                };
            }
            return {
                data: {
                    interventionId: 'demo-intervention',
                    userId: userId,
                    interventionType: 'stress_relief',
                    interventionDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                    before: {
                        period: {
                            start: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000),
                            end: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                        },
                        sessionsCount: 5,
                        avgMentalHealth: 45,
                        avgStress: 68,
                        avgFocus: 42,
                        abandonmentRate: 0.35,
                    },
                    after: {
                        period: {
                            start: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
                            end: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                        },
                        sessionsCount: 6,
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
                    notes: '⚠️ DEMO DATA: Insufficient real data for comparison. Values are simulated.',
                },
            };
        }
        catch (error) {
            console.error('Error in getInterventionEffectiveness:', error);
            return {
                data: {
                    interventionId: 'demo-intervention',
                    userId: userId,
                    interventionType: 'stress_relief',
                    interventionDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                    before: {
                        period: {
                            start: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000),
                            end: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                        },
                        sessionsCount: 5,
                        avgMentalHealth: 45,
                        avgStress: 68,
                        avgFocus: 42,
                        abandonmentRate: 0.35,
                    },
                    after: {
                        period: {
                            start: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
                            end: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                        },
                        sessionsCount: 6,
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
                    notes: '⚠️ DEMO DATA: Error occurred. Using simulated data.',
                },
            };
        }
    }
    async getPersonalBaseline(userId) {
        const baseline = await this.earlyWarningService['calculatePersonalBaseline'](userId);
        if (!baseline) {
            return {
                data: null,
            };
        }
        return {
            data: baseline,
        };
    }
    async checkEarlyWarning(userId) {
        const result = await this.earlyWarningService.checkEarlyWarning(userId);
        return {
            data: result,
        };
    }
};
exports.EarlyWarningController = EarlyWarningController;
__decorate([
    (0, common_1.Get)('explainable-alert/:userId'),
    (0, swagger_1.ApiOperation)({ summary: '[LOGIC 5] Generate Explainable Alert' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EarlyWarningController.prototype, "getExplainableAlert", null);
__decorate([
    (0, common_1.Get)('intervention-effectiveness/:userId'),
    (0, swagger_1.ApiOperation)({ summary: '[LOGIC 4] Intervention Effectiveness Summary' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EarlyWarningController.prototype, "getInterventionEffectiveness", null);
__decorate([
    (0, common_1.Get)(':userId/baseline'),
    (0, swagger_1.ApiOperation)({ summary: '[LOGIC 2] Get Personal Baseline' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EarlyWarningController.prototype, "getPersonalBaseline", null);
__decorate([
    (0, common_1.Get)(':userId'),
    (0, swagger_1.ApiOperation)({ summary: '[LOGIC 1,2,3] Check Early Warning' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EarlyWarningController.prototype, "checkEarlyWarning", null);
exports.EarlyWarningController = EarlyWarningController = __decorate([
    (0, swagger_1.ApiTags)('Early Warning System'),
    (0, common_1.Controller)('api/early-warning'),
    __metadata("design:paramtypes", [early_warning_service_1.EarlyWarningService,
        intervention_outcome_service_1.InterventionOutcomeService,
        explainable_alert_service_1.ExplainableAlertService])
], EarlyWarningController);
//# sourceMappingURL=early-warning.controller.js.map