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
exports.MentalHealthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const Alert_detection_service_1 = require("../services/Alert_detection.service");
const Risk_profile_service_1 = require("../services/Risk-profile.service");
const Intervention_service_1 = require("../services/Intervention.service");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
let MentalHealthController = class MentalHealthController {
    constructor(alertService, riskProfileService, interventionService) {
        this.alertService = alertService;
        this.riskProfileService = riskProfileService;
        this.interventionService = interventionService;
    }
    async getUserMentalHealthDashboard(userId) {
        const [profile, activeAlerts, recentInterventions] = await Promise.all([
            this.riskProfileService.getUserRiskProfile(userId),
            this.alertService.getUserActiveAlerts(userId),
            this.interventionService.getUserInterventions(userId, 5),
        ]);
        return {
            riskProfile: profile
                ? {
                    overallRiskLevel: profile.overallRiskLevel,
                    riskScore: Number(profile.riskScore),
                    components: {
                        stress: Number(profile.stressRisk),
                        burnout: Number(profile.burnoutRisk),
                        engagement: Number(profile.engagementRisk),
                        stability: Number(profile.stabilityRisk),
                    },
                    trends: {
                        mentalHealth7d: Number(profile.mentalHealthTrend7d),
                        mentalHealth30d: Number(profile.mentalHealthTrend30d),
                        focus7d: Number(profile.focusTrend7d),
                        stress7d: Number(profile.stressTrend7d),
                    },
                    flags: {
                        consistentStruggle: profile.hasConsistentStruggle,
                        decliningPattern: profile.hasDecliningPattern,
                        irregularSchedule: profile.hasIrregularSchedule,
                        excessiveStudy: profile.hasExcessiveStudy,
                    },
                    activity: {
                        sessionsLast7d: profile.sessionsLast7d,
                        sessionsLast30d: profile.sessionsLast30d,
                        avgSessionMinutes: Number(profile.avgSessionDurationMinutes),
                        abandonedRate: Number(profile.abandonedSessionsRate),
                    },
                    recommendations: profile.activeRecommendations,
                    interventionNeeded: profile.interventionNeeded,
                    lastCalculated: profile.lastCalculatedAt,
                }
                : null,
            activeAlerts: {
                count: activeAlerts.length,
                critical: activeAlerts.filter((a) => a.severity === 'critical').length,
                warning: activeAlerts.filter((a) => a.severity === 'warning').length,
                alerts: activeAlerts.map((a) => ({
                    id: a.id,
                    type: a.alertType,
                    severity: a.severity,
                    message: a.message,
                    riskScore: a.riskScore,
                    detectedAt: a.detectedAt,
                    recommendations: a.recommendations,
                })),
            },
            recentInterventions: recentInterventions.map((i) => ({
                id: i.id,
                type: i.interventionType,
                message: i.message,
                status: i.status,
                createdAt: i.createdAt,
            })),
        };
    }
    async getUserRiskProfile(userId) {
        const profile = await this.riskProfileService.getUserRiskProfile(userId);
        if (!profile) {
            return {
                error: 'Profile not found',
                message: 'Risk profile chưa được tính toán. Hãy hoàn thành ít nhất 1 session.',
            };
        }
        return {
            profile: {
                overallRiskLevel: profile.overallRiskLevel,
                riskScore: Number(profile.riskScore),
                breakdown: {
                    stressRisk: Number(profile.stressRisk),
                    burnoutRisk: Number(profile.burnoutRisk),
                    engagementRisk: Number(profile.engagementRisk),
                    stabilityRisk: Number(profile.stabilityRisk),
                },
                trends: {
                    mentalHealth: {
                        last7Days: Number(profile.mentalHealthTrend7d),
                        last30Days: Number(profile.mentalHealthTrend30d),
                        interpretation: profile.mentalHealthTrend7d > 0 ? 'improving' : 'declining',
                    },
                    focus: {
                        last7Days: Number(profile.focusTrend7d),
                        interpretation: profile.focusTrend7d > 0 ? 'improving' : 'declining',
                    },
                    stress: {
                        last7Days: Number(profile.stressTrend7d),
                        interpretation: profile.stressTrend7d > 0 ? 'increasing' : 'decreasing',
                    },
                },
                activityMetrics: {
                    sessionsLast7d: profile.sessionsLast7d,
                    sessionsLast30d: profile.sessionsLast30d,
                    avgSessionDuration: Number(profile.avgSessionDurationMinutes),
                    abandonedRate: Number(profile.abandonedSessionsRate),
                },
                patterns: {
                    consistentStruggle: profile.hasConsistentStruggle,
                    decliningPattern: profile.hasDecliningPattern,
                    irregularSchedule: profile.hasIrregularSchedule,
                    excessiveStudy: profile.hasExcessiveStudy,
                    daysSincePositive: profile.daysSinceLastPositiveSession,
                    consecutiveNegative: profile.consecutiveNegativeSessions,
                },
                alertHistory: {
                    totalCritical: profile.totalCriticalAlerts,
                    unresolvedCount: profile.unresolvedAlertsCount,
                    lastAlertAt: profile.lastAlertAt,
                },
                recommendations: profile.activeRecommendations,
                interventionNeeded: profile.interventionNeeded,
                lastCalculated: profile.lastCalculatedAt,
            },
        };
    }
    async calculateRiskProfile(userId) {
        const profile = await this.riskProfileService.calculateRiskProfile(userId);
        return {
            success: true,
            message: 'Risk profile calculated successfully',
            riskLevel: profile.overallRiskLevel,
            riskScore: Number(profile.riskScore),
        };
    }
    async getUserAlerts(userId, status, limit) {
        const alerts = await this.alertService.getUserActiveAlerts(userId);
        let filtered = alerts;
        if (status) {
            filtered = alerts.filter((a) => a.status === status);
        }
        if (limit) {
            filtered = filtered.slice(0, Number(limit));
        }
        return {
            total: filtered.length,
            alerts: filtered.map((a) => ({
                id: a.id,
                sessionId: a.sessionId,
                type: a.alertType,
                severity: a.severity,
                status: a.status,
                message: a.message,
                detailedAnalysis: a.detailedAnalysis,
                metadata: a.metadata,
                recommendations: a.recommendations,
                riskScore: a.riskScore,
                detectedAt: a.detectedAt,
                acknowledgedAt: a.acknowledgedAt,
                resolvedAt: a.resolvedAt,
            })),
        };
    }
    async getAlertDetail(alertId) {
        return {
            message: 'Alert detail endpoint',
            alertId,
        };
    }
    async acknowledgeAlert(alertId) {
        await this.alertService.acknowledgeAlert(alertId);
        return {
            success: true,
            message: 'Alert acknowledged',
        };
    }
    async resolveAlert(alertId) {
        await this.alertService.resolveAlert(alertId);
        return {
            success: true,
            message: 'Alert resolved',
        };
    }
    async dismissAlert(alertId) {
        await this.alertService.dismissAlert(alertId);
        return {
            success: true,
            message: 'Alert dismissed',
        };
    }
    async getUserInterventions(userId, limit) {
        const interventions = await this.interventionService.getUserInterventions(userId, limit ? Number(limit) : 20);
        return {
            total: interventions.length,
            interventions: interventions.map((i) => ({
                id: i.id,
                alertId: i.alertId,
                type: i.interventionType,
                status: i.status,
                message: i.message,
                content: i.content,
                deliveryChannel: i.deliveryChannel,
                createdAt: i.createdAt,
                viewedAt: i.viewedAt,
                engagedAt: i.engagedAt,
                completedAt: i.completedAt,
                effectivenessRating: i.effectivenessRating,
            })),
        };
    }
    async markInterventionViewed(interventionId) {
        await this.interventionService.markAsViewed(interventionId);
        return {
            success: true,
            message: 'Intervention marked as viewed',
        };
    }
    async markInterventionEngaged(interventionId) {
        await this.interventionService.markAsEngaged(interventionId);
        return {
            success: true,
            message: 'Intervention marked as engaged',
        };
    }
    async markInterventionCompleted(interventionId) {
        await this.interventionService.markAsCompleted(interventionId);
        return {
            success: true,
            message: 'Intervention marked as completed',
        };
    }
    async submitInterventionFeedback(interventionId, body) {
        await this.interventionService.submitFeedback(interventionId, body.rating, body.feedback);
        return {
            success: true,
            message: 'Feedback submitted',
        };
    }
    async getInterventionEffectiveness(userId) {
        const effectiveness = await this.interventionService.getInterventionEffectiveness(userId);
        return {
            effectiveness: {
                totalSent: effectiveness.totalSent,
                viewedRate: Number((effectiveness.viewedRate * 100).toFixed(1)),
                engagedRate: Number((effectiveness.engagedRate * 100).toFixed(1)),
                completedRate: Number((effectiveness.completedRate * 100).toFixed(1)),
                avgRating: Number(effectiveness.avgRating.toFixed(2)),
            },
        };
    }
    async analyzePatterns(userId) {
        const alerts = await this.alertService.runPatternAnalysis(userId);
        return {
            success: true,
            message: `Pattern analysis completed`,
            alertsDetected: alerts.length,
            alerts: alerts.map((a) => ({
                type: a.alertType,
                severity: a.severity,
                message: a.message,
                riskScore: a.riskScore,
            })),
        };
    }
    async getBaselineComparison(userId) {
        return this.riskProfileService.getBaselineComparison(userId);
    }
};
exports.MentalHealthController = MentalHealthController;
__decorate([
    (0, common_1.Get)('users/:userId/dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Dashboard sức khỏe tinh thần của user' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getUserMentalHealthDashboard", null);
__decorate([
    (0, common_1.Get)('users/:userId/risk-profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Chi tiết risk profile' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getUserRiskProfile", null);
__decorate([
    (0, common_1.Post)('users/:userId/risk-profile/calculate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Tính toán lại risk profile' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "calculateRiskProfile", null);
__decorate([
    (0, common_1.Get)('users/:userId/alerts'),
    (0, swagger_1.ApiOperation)({ summary: 'Danh sách alerts' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getUserAlerts", null);
__decorate([
    (0, common_1.Get)('alerts/:alertId'),
    (0, swagger_1.ApiOperation)({ summary: 'Chi tiết alert' }),
    __param(0, (0, common_1.Param)('alertId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getAlertDetail", null);
__decorate([
    (0, common_1.Put)('alerts/:alertId/acknowledge'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Xác nhận alert' }),
    __param(0, (0, common_1.Param)('alertId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "acknowledgeAlert", null);
__decorate([
    (0, common_1.Put)('alerts/:alertId/resolve'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu alert đã giải quyết' }),
    __param(0, (0, common_1.Param)('alertId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "resolveAlert", null);
__decorate([
    (0, common_1.Put)('alerts/:alertId/dismiss'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Bỏ qua alert' }),
    __param(0, (0, common_1.Param)('alertId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "dismissAlert", null);
__decorate([
    (0, common_1.Get)('users/:userId/interventions'),
    (0, swagger_1.ApiOperation)({ summary: 'Lịch sử interventions' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getUserInterventions", null);
__decorate([
    (0, common_1.Put)('interventions/:interventionId/viewed'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu intervention đã xem' }),
    __param(0, (0, common_1.Param)('interventionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "markInterventionViewed", null);
__decorate([
    (0, common_1.Put)('interventions/:interventionId/engaged'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu đã tương tác với intervention' }),
    __param(0, (0, common_1.Param)('interventionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "markInterventionEngaged", null);
__decorate([
    (0, common_1.Put)('interventions/:interventionId/completed'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu intervention đã hoàn thành' }),
    __param(0, (0, common_1.Param)('interventionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "markInterventionCompleted", null);
__decorate([
    (0, common_1.Post)('interventions/:interventionId/feedback'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Gửi feedback về intervention' }),
    __param(0, (0, common_1.Param)('interventionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "submitInterventionFeedback", null);
__decorate([
    (0, common_1.Get)('users/:userId/intervention-effectiveness'),
    (0, swagger_1.ApiOperation)({ summary: 'Hiệu quả intervention' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getInterventionEffectiveness", null);
__decorate([
    (0, common_1.Post)('users/:userId/analyze-patterns'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Phân tích patterns sức khỏe tinh thần' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "analyzePatterns", null);
__decorate([
    (0, common_1.Get)('users/:userId/baseline-comparison'),
    (0, swagger_1.ApiOperation)({ summary: 'So sánh với baseline cá nhân' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthController.prototype, "getBaselineComparison", null);
exports.MentalHealthController = MentalHealthController = __decorate([
    (0, swagger_1.ApiTags)('Mental Health Monitoring'),
    (0, common_1.Controller)('mental-health'),
    __metadata("design:paramtypes", [Alert_detection_service_1.AlertDetectionService,
        Risk_profile_service_1.RiskProfileService,
        Intervention_service_1.InterventionService])
], MentalHealthController);
//# sourceMappingURL=Mental-health.controller.js.map