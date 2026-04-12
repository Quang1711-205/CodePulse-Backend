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
exports.AdminMentalHealthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const Risk_profile_service_1 = require("../services/Risk-profile.service");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
const Intervention_log_entity_1 = require("../entities/Intervention-log.entity");
const Mentals_healths_alert_entity_2 = require("../entities/Mentals-healths-alert.entity");
let AdminMentalHealthController = class AdminMentalHealthController {
    constructor(riskProfileService, alertRepo, interventionRepo) {
        this.riskProfileService = riskProfileService;
        this.alertRepo = alertRepo;
        this.interventionRepo = interventionRepo;
    }
    async getHighRiskUsers() {
        const profiles = await this.riskProfileService.getHighRiskUsers();
        return {
            total: profiles.length,
            users: profiles.map((p) => ({
                userId: p.userId,
                riskLevel: p.overallRiskLevel,
                riskScore: Number(p.riskScore),
                breakdown: {
                    stress: Number(p.stressRisk),
                    burnout: Number(p.burnoutRisk),
                    engagement: Number(p.engagementRisk),
                    stability: Number(p.stabilityRisk),
                },
                flags: {
                    consistentStruggle: p.hasConsistentStruggle,
                    decliningPattern: p.hasDecliningPattern,
                    interventionNeeded: p.interventionNeeded,
                },
                alerts: {
                    unresolvedCount: p.unresolvedAlertsCount,
                    totalCritical: p.totalCriticalAlerts,
                    lastAlertAt: p.lastAlertAt,
                },
                activity: {
                    sessionsLast7d: p.sessionsLast7d,
                    daysSincePositive: p.daysSinceLastPositiveSession,
                    consecutiveNegative: p.consecutiveNegativeSessions,
                },
                lastCalculated: p.lastCalculatedAt,
            })),
        };
    }
    async getSystemMetrics(period = '24h') {
        const now = new Date();
        let startDate;
        switch (period) {
            case '24h':
                startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
        }
        const [highRiskUsers, activeAlerts, recentInterventions, allInterventions,] = await Promise.all([
            this.riskProfileService.getHighRiskUsers(),
            this.alertRepo.find({
                where: {
                    status: Mentals_healths_alert_entity_2.AlertStatus.ACTIVE,
                },
            }),
            this.interventionRepo.find({
                where: {
                    createdAt: (0, typeorm_2.MoreThan)(startDate),
                },
            }),
            this.interventionRepo.find({
                where: {
                    createdAt: (0, typeorm_2.MoreThan)(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
                },
            }),
        ]);
        const viewed = recentInterventions.filter((i) => i.status === 'viewed' ||
            i.status === 'engaged' ||
            i.status === 'completed').length;
        const engaged = recentInterventions.filter((i) => i.status === 'engaged' || i.status === 'completed').length;
        const completed = recentInterventions.filter((i) => i.status === 'completed').length;
        const avgEngagement = recentInterventions.length > 0
            ? (viewed + engaged * 2 + completed * 3) /
                (recentInterventions.length * 3)
            : 0;
        const alertsByType = activeAlerts.reduce((acc, alert) => {
            acc[alert.alertType] = (acc[alert.alertType] || 0) + 1;
            return acc;
        }, {});
        const alertsBySeverity = activeAlerts.reduce((acc, alert) => {
            acc[alert.severity] = (acc[alert.severity] || 0) + 1;
            return acc;
        }, {});
        const interventionsByType = recentInterventions.reduce((acc, intervention) => {
            acc[intervention.interventionType] =
                (acc[intervention.interventionType] || 0) + 1;
            return acc;
        }, {});
        return {
            period,
            overview: {
                highRiskUsersCount: highRiskUsers.length,
                activeAlertsCount: activeAlerts.length,
                interventionsSent: recentInterventions.length,
                avgInterventionEngagement: Number((avgEngagement * 100).toFixed(1)),
            },
            alerts: {
                total: activeAlerts.length,
                byType: alertsByType,
                bySeverity: alertsBySeverity,
            },
            interventions: {
                total: recentInterventions.length,
                byType: interventionsByType,
                effectiveness: {
                    viewedRate: Number(((viewed / (recentInterventions.length || 1)) *
                        100).toFixed(1)),
                    engagedRate: Number(((engaged / (recentInterventions.length || 1)) *
                        100).toFixed(1)),
                    completedRate: Number(((completed / (recentInterventions.length || 1)) *
                        100).toFixed(1)),
                },
            },
            trends: {
                last30Days: {
                    totalInterventions: allInterventions.length,
                    avgPerDay: Number((allInterventions.length / 30).toFixed(1)),
                },
            },
        };
    }
    async getAlertTrends(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const alerts = await this.alertRepo.find({
            where: {
                detectedAt: (0, typeorm_2.MoreThan)(startDate),
            },
            order: {
                detectedAt: 'ASC',
            },
        });
        const dailyAlerts = alerts.reduce((acc, alert) => {
            const date = alert.detectedAt.toISOString().split('T')[0];
            if (!acc[date]) {
                acc[date] = {
                    date,
                    total: 0,
                    byType: {},
                    bySeverity: {},
                };
            }
            acc[date].total++;
            acc[date].byType[alert.alertType] =
                (acc[date].byType[alert.alertType] || 0) + 1;
            acc[date].bySeverity[alert.severity] =
                (acc[date].bySeverity[alert.severity] || 0) + 1;
            return acc;
        }, {});
        return {
            period: `${days} days`,
            totalAlerts: alerts.length,
            dailyBreakdown: Object.values(dailyAlerts),
        };
    }
    async getInterventionEffectiveness() {
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        const interventions = await this.interventionRepo.find({
            where: {
                createdAt: (0, typeorm_2.MoreThan)(last30Days),
            },
        });
        if (interventions.length === 0) {
            return {
                message: 'No interventions in the last 30 days',
            };
        }
        const viewed = interventions.filter((i) => i.status === 'viewed' ||
            i.status === 'engaged' ||
            i.status === 'completed').length;
        const engaged = interventions.filter((i) => i.status === 'engaged' || i.status === 'completed').length;
        const completed = interventions.filter((i) => i.status === 'completed').length;
        const typeEffectiveness = interventions.reduce((acc, intervention) => {
            const type = intervention.interventionType;
            if (!acc[type]) {
                acc[type] = {
                    total: 0,
                    viewed: 0,
                    engaged: 0,
                    completed: 0,
                    ratings: [],
                };
            }
            acc[type].total++;
            if (intervention.status === 'viewed' ||
                intervention.status === 'engaged' ||
                intervention.status === 'completed') {
                acc[type].viewed++;
            }
            if (intervention.status === 'engaged' ||
                intervention.status === 'completed') {
                acc[type].engaged++;
            }
            if (intervention.status === 'completed') {
                acc[type].completed++;
            }
            if (intervention.effectivenessRating) {
                acc[type].ratings.push(intervention.effectivenessRating);
            }
            return acc;
        }, {});
        Object.keys(typeEffectiveness).forEach((type) => {
            const data = typeEffectiveness[type];
            data.viewedRate = Number(((data.viewed / data.total) * 100).toFixed(1));
            data.engagedRate = Number(((data.engaged / data.total) * 100).toFixed(1));
            data.completedRate = Number(((data.completed / data.total) * 100).toFixed(1));
            data.avgRating =
                data.ratings.length > 0
                    ? Number((data.ratings.reduce((sum, r) => sum + r, 0) /
                        data.ratings.length).toFixed(2))
                    : null;
        });
        return {
            period: '30 days',
            overall: {
                totalInterventions: interventions.length,
                viewedRate: Number(((viewed / interventions.length) * 100).toFixed(1)),
                engagedRate: Number(((engaged / interventions.length) * 100).toFixed(1)),
                completedRate: Number(((completed / interventions.length) * 100).toFixed(1)),
            },
            byType: typeEffectiveness,
        };
    }
};
exports.AdminMentalHealthController = AdminMentalHealthController;
__decorate([
    (0, common_1.Get)('high-risk-users'),
    (0, swagger_1.ApiOperation)({ summary: 'Danh sách users high-risk cần can thiệp' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminMentalHealthController.prototype, "getHighRiskUsers", null);
__decorate([
    (0, common_1.Get)('system-metrics'),
    (0, swagger_1.ApiOperation)({ summary: 'System-wide mental health metrics' }),
    __param(0, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminMentalHealthController.prototype, "getSystemMetrics", null);
__decorate([
    (0, common_1.Get)('alert-trends'),
    (0, swagger_1.ApiOperation)({ summary: 'Alert trends over time' }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminMentalHealthController.prototype, "getAlertTrends", null);
__decorate([
    (0, common_1.Get)('intervention-effectiveness'),
    (0, swagger_1.ApiOperation)({
        summary: 'Overall intervention effectiveness metrics',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminMentalHealthController.prototype, "getInterventionEffectiveness", null);
exports.AdminMentalHealthController = AdminMentalHealthController = __decorate([
    (0, swagger_1.ApiTags)('Admin - Mental Health Monitoring'),
    (0, common_1.Controller)('admin/mental-health'),
    __param(1, (0, typeorm_1.InjectRepository)(Mentals_healths_alert_entity_1.MentalHealthAlert, 'emotionDB')),
    __param(2, (0, typeorm_1.InjectRepository)(Intervention_log_entity_1.InterventionLog, 'emotionDB')),
    __metadata("design:paramtypes", [Risk_profile_service_1.RiskProfileService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminMentalHealthController);
//# sourceMappingURL=Admin-mental-health.controller.js.map