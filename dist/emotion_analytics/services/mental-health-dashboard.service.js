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
var MentalHealthDashboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MentalHealthDashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_session_summary_entity_1 = require("../entities/emotion-session-summary.entity");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
const Mental_health_risk_profile_entity_1 = require("../entities/Mental-health-risk-profile.entity");
const Intervention_log_entity_1 = require("../entities/Intervention-log.entity");
const Risk_profile_service_1 = require("./Risk-profile.service");
const Alert_detection_service_1 = require("./Alert_detection.service");
const Intervention_service_1 = require("./Intervention.service");
let MentalHealthDashboardService = MentalHealthDashboardService_1 = class MentalHealthDashboardService {
    constructor(sessionRepo, summaryRepo, alertRepo, profileRepo, interventionRepo, riskProfileService, alertDetectionService, interventionService) {
        this.sessionRepo = sessionRepo;
        this.summaryRepo = summaryRepo;
        this.alertRepo = alertRepo;
        this.profileRepo = profileRepo;
        this.interventionRepo = interventionRepo;
        this.riskProfileService = riskProfileService;
        this.alertDetectionService = alertDetectionService;
        this.interventionService = interventionService;
        this.logger = new common_1.Logger(MentalHealthDashboardService_1.name);
        this.PREDICTION_CONFIG = {
            ALPHA_RISK: 0.3,
            ALPHA_MOOD: 0.4,
            ALPHA_STRESS: 0.35,
            ALPHA_FOCUS: 0.35,
            BASE_CONFIDENCE: 90,
            CONFIDENCE_DECAY: 3,
            MIN_CONFIDENCE: 40,
            MIN_SESSIONS: 3,
            OPTIMAL_SESSIONS: 10,
        };
    }
    async getDashboardOverview(userId) {
        this.logger.log(`Getting dashboard overview for user ${userId}`);
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [riskProfile, sessions30d, activeAlerts, recentInterventions, predictions,] = await Promise.all([
            this.profileRepo.findOne({ where: { userId } }),
            this.sessionRepo.find({
                where: {
                    userId,
                    status: emotion_session_entity_1.SessionStatus.COMPLETED,
                    startedAt: (0, typeorm_2.MoreThan)(last30Days),
                },
                relations: ['summary'],
                order: { startedAt: 'ASC' },
            }),
            this.alertRepo.find({
                where: {
                    userId,
                    status: Mentals_healths_alert_entity_1.AlertStatus.ACTIVE,
                },
                order: { severity: 'DESC', detectedAt: 'DESC' },
            }),
            this.interventionRepo.find({
                where: { userId },
                order: { createdAt: 'DESC' },
                take: 10,
            }),
            this.calculatePredictionsFixed(userId, 14),
        ]);
        const historical = await this.buildHistoricalDataFixed(sessions30d);
        const alertCategories = this.categorizeAlerts(activeAlerts);
        const currentRiskScore = riskProfile?.riskScore || 0;
        const currentMood = this.calculateCurrentMood(sessions30d);
        const currentStress = riskProfile?.stressRisk || 0;
        const currentFocus = this.calculateCurrentFocus(sessions30d);
        return {
            current: {
                riskScore: Number(currentRiskScore.toFixed(1)),
                mood: Number(currentMood.toFixed(1)),
                stress: Number(currentStress.toFixed(1)),
                focus: Number(currentFocus.toFixed(1)),
                timestamp: now.toISOString(),
            },
            historical,
            predictions,
            thresholds: {
                warning: 60,
                danger: 75,
            },
            trends: {
                week: {
                    change: riskProfile?.mentalHealthTrend7d || 0,
                    direction: (riskProfile?.mentalHealthTrend7d || 0) > 0 ? 'up' : 'down',
                },
                month: {
                    change: riskProfile?.mentalHealthTrend30d || 0,
                    direction: (riskProfile?.mentalHealthTrend30d || 0) > 0 ? 'up' : 'down',
                },
            },
            riskProfile: riskProfile ? {
                level: riskProfile.overallRiskLevel,
                score: Number(riskProfile.riskScore.toFixed(1)),
                components: {
                    stress: Number(riskProfile.stressRisk.toFixed(1)),
                    burnout: Number(riskProfile.burnoutRisk.toFixed(1)),
                    engagement: Number(riskProfile.engagementRisk.toFixed(1)),
                    stability: Number(riskProfile.stabilityRisk.toFixed(1)),
                },
                trends: {
                    mentalHealth7d: Number(riskProfile.mentalHealthTrend7d.toFixed(1)),
                    mentalHealth30d: Number(riskProfile.mentalHealthTrend30d.toFixed(1)),
                    focus7d: Number(riskProfile.focusTrend7d.toFixed(1)),
                    stress7d: Number(riskProfile.stressTrend7d.toFixed(1)),
                },
                activity: {
                    sessionsLast7d: riskProfile.sessionsLast7d,
                    sessionsLast30d: riskProfile.sessionsLast30d,
                    avgSessionMinutes: Number(riskProfile.avgSessionDurationMinutes.toFixed(1)),
                    abandonedRate: Number(riskProfile.abandonedSessionsRate),
                },
                flags: {
                    consistentStruggle: riskProfile.hasConsistentStruggle,
                    decliningPattern: riskProfile.hasDecliningPattern,
                    irregularSchedule: riskProfile.hasIrregularSchedule,
                    excessiveStudy: riskProfile.hasExcessiveStudy,
                },
                interventionNeeded: riskProfile.interventionNeeded,
                recommendations: riskProfile.activeRecommendations || [],
            } : null,
            activeAlerts: {
                count: activeAlerts.length,
                critical: alertCategories.critical.length,
                warning: alertCategories.warning.length,
                info: alertCategories.info.length,
                alerts: activeAlerts.map(a => ({
                    id: a.id,
                    type: a.alertType,
                    severity: a.severity,
                    status: a.status,
                    message: a.message,
                    riskScore: a.riskScore,
                    detectedAt: a.detectedAt,
                    recommendations: a.recommendations,
                })),
            },
            recentInterventions: recentInterventions.map(i => ({
                id: i.id,
                alertId: i.alertId,
                type: i.interventionType,
                status: i.status,
                message: i.message,
                content: i.content,
                createdAt: i.createdAt,
                viewedAt: i.viewedAt,
                effectivenessRating: i.effectivenessRating,
            })),
        };
    }
    async getPredictions(userId, days = 14) {
        return this.calculatePredictionsFixed(userId, days);
    }
    async calculatePredictionsFixed(userId, days) {
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.MoreThan)(last30Days),
            },
            relations: ['summary'],
            order: { startedAt: 'ASC' },
        });
        if (sessions.length < this.PREDICTION_CONFIG.MIN_SESSIONS) {
            return [];
        }
        const summaries = sessions.map(s => s.summary).filter(s => s !== null);
        const historicalData = summaries.map((s) => {
            const riskScore = this.calculateRiskScoreFromSummary(s);
            return {
                mentalHealth: s.mentalHealthScore,
                stress: s.stressScore,
                focus: s.focusScore,
                riskScore,
            };
        });
        const riskProfile = await this.profileRepo.findOne({ where: { userId } });
        const currentRiskScore = riskProfile?.riskScore || historicalData[historicalData.length - 1]?.riskScore || 50;
        const currentMood = historicalData[historicalData.length - 1]?.mentalHealth || 50;
        const currentStress = historicalData[historicalData.length - 1]?.stress || 50;
        const currentFocus = historicalData[historicalData.length - 1]?.focus || 50;
        const trendRisk = this.calculateExponentialTrend(historicalData.map(d => d.riskScore), this.PREDICTION_CONFIG.ALPHA_RISK);
        const trendMood = this.calculateExponentialTrend(historicalData.map(d => d.mentalHealth), this.PREDICTION_CONFIG.ALPHA_MOOD);
        const trendStress = this.calculateExponentialTrend(historicalData.map(d => d.stress), this.PREDICTION_CONFIG.ALPHA_STRESS);
        const trendFocus = this.calculateExponentialTrend(historicalData.map(d => d.focus), this.PREDICTION_CONFIG.ALPHA_FOCUS);
        const predictions = [];
        let lastRisk = currentRiskScore;
        let lastMood = currentMood;
        let lastStress = currentStress;
        let lastFocus = currentFocus;
        for (let i = 1; i <= days; i++) {
            const futureDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
            const decayFactor = Math.exp(-i / 7);
            const predictedRisk = this.clamp(lastRisk + trendRisk * decayFactor, 0, 100);
            const predictedMood = this.clamp(lastMood + trendMood * decayFactor, 0, 100);
            const predictedStress = this.clamp(lastStress + trendStress * decayFactor, 0, 100);
            const predictedFocus = this.clamp(lastFocus + trendFocus * decayFactor, 0, 100);
            const dataQuality = Math.min(sessions.length / this.PREDICTION_CONFIG.OPTIMAL_SESSIONS, 1);
            const recencyFactor = 1 - (i / days) * 0.5;
            const confidence = Math.max(this.PREDICTION_CONFIG.MIN_CONFIDENCE, this.PREDICTION_CONFIG.BASE_CONFIDENCE * dataQuality * recencyFactor - i * this.PREDICTION_CONFIG.CONFIDENCE_DECAY);
            const factors = this.identifyRiskFactorsFixed(sessions, i, {
                predictedRisk,
                predictedMood,
                predictedStress,
                predictedFocus,
            });
            predictions.push({
                date: futureDate.toISOString().split('T')[0],
                riskScore: Number(predictedRisk.toFixed(1)),
                mood: Number(predictedMood.toFixed(1)),
                stress: Number(predictedStress.toFixed(1)),
                focus: Number(predictedFocus.toFixed(1)),
                confidence: Math.round(confidence),
                factors,
            });
            lastRisk = predictedRisk;
            lastMood = predictedMood;
            lastStress = predictedStress;
            lastFocus = predictedFocus;
        }
        this.logger.log(`✅ Generated ${predictions.length} predictions | Current risk: ${currentRiskScore.toFixed(1)} | Trend: ${trendRisk.toFixed(2)}`);
        return predictions;
    }
    calculateExponentialTrend(values, alpha) {
        if (values.length < 2)
            return 0;
        let ewma = values[0];
        const ewmaHistory = [ewma];
        for (let i = 1; i < values.length; i++) {
            ewma = alpha * values[i] + (1 - alpha) * ewma;
            ewmaHistory.push(ewma);
        }
        const changes = [];
        for (let i = 1; i < ewmaHistory.length; i++) {
            changes.push(ewmaHistory[i] - ewmaHistory[i - 1]);
        }
        const avgChange = changes.reduce((sum, c) => sum + c, 0) / changes.length;
        return avgChange;
    }
    calculateRiskScoreFromSummary(summary) {
        const stressComponent = summary.stressScore * 0.30;
        const mentalHealthComponent = (100 - summary.mentalHealthScore) * 0.30;
        const focusComponent = (100 - summary.focusScore) * 0.20;
        const volatilityComponent = Number(summary.emotionalVolatility) * 100 * 0.20;
        const riskScore = stressComponent +
            mentalHealthComponent +
            focusComponent +
            volatilityComponent;
        return Math.max(0, Math.min(100, riskScore));
    }
    identifyRiskFactorsFixed(sessions, daysAhead, predicted) {
        const factors = [];
        const recentSessions = sessions.slice(-7);
        const summaries = recentSessions.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length === 0)
            return ['dựa trên dữ liệu hạn chế'];
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
        const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        if (avgStress > 70) {
            factors.push('stress hiện tại cao');
        }
        else if (avgStress > 60) {
            factors.push('stress tăng dần');
        }
        if (avgMentalHealth < 35) {
            factors.push('sức khỏe tinh thần yếu');
        }
        else if (avgMentalHealth < 50) {
            factors.push('sức khỏe tinh thần giảm');
        }
        if (avgFocus < 35) {
            factors.push('khó tập trung');
        }
        const negativeCount = summaries.filter((s) => s.dominantEmotion === 'negative').length;
        if (negativeCount >= 5) {
            factors.push('nhiều phiên học khó khăn');
        }
        else if (negativeCount >= 3) {
            factors.push('gặp khó khăn gần đây');
        }
        if (predicted.predictedRisk > 75) {
            factors.push('dự báo nguy cơ cao');
        }
        if (predicted.predictedStress > 70) {
            factors.push('stress dự kiến tăng');
        }
        if (predicted.predictedMood < 40) {
            factors.push('mood dự kiến thấp');
        }
        if (daysAhead === 7 || daysAhead === 14) {
            factors.push('thời điểm thường có deadline');
        }
        if (factors.length === 0) {
            factors.push('dựa trên xu hướng hiện tại');
        }
        return factors;
    }
    async getRealtimeMetrics(userId) {
        const now = new Date();
        const recentSession = await this.sessionRepo.findOne({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.ACTIVE,
            },
            relations: ['summary', 'snapshots'],
            order: { startedAt: 'DESC' },
        });
        if (!recentSession) {
            return {
                focus: { value: 0, trend: 'stable', lastUpdate: null },
                stress: { value: 0, trend: 'stable', lastUpdate: null },
                mood: { value: 0, trend: 'stable', lastUpdate: null },
                alerts: [],
            };
        }
        const recentSnapshots = recentSession.snapshots?.slice(-20) || [];
        let currentFocus = 0;
        let currentStress = 0;
        let currentMood = 50;
        if (recentSnapshots.length > 0) {
            const avgConfidence = recentSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / recentSnapshots.length;
            const avgStability = recentSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / recentSnapshots.length;
            currentFocus = Math.round(((avgConfidence + avgStability) / 2) * 100);
            const positiveCount = recentSnapshots.filter(s => s.emotion === 'positive').length;
            const negativeCount = recentSnapshots.filter(s => s.emotion === 'negative').length;
            currentStress = Math.round((negativeCount / recentSnapshots.length) * 100);
            currentMood = Math.round(((positiveCount - negativeCount) / recentSnapshots.length + 1) * 50);
        }
        const previousSnapshots = recentSession.snapshots?.slice(-40, -20) || [];
        let focusTrend = 'stable';
        let stressTrend = 'stable';
        let moodTrend = 'stable';
        if (previousSnapshots.length >= 10) {
            const prevAvgConf = previousSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / previousSnapshots.length;
            const prevAvgStab = previousSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / previousSnapshots.length;
            const prevFocus = ((prevAvgConf + prevAvgStab) / 2) * 100;
            const focusDiff = currentFocus - prevFocus;
            if (focusDiff > 10)
                focusTrend = 'up';
            else if (focusDiff < -10)
                focusTrend = 'down';
        }
        const immediateAlerts = [];
        if (currentStress > 75) {
            immediateAlerts.push({
                type: 'stress_spike',
                severity: 'warning',
                message: `Stress cao (${currentStress}%)`,
                suggestedAction: 'take_break',
            });
        }
        return {
            focus: {
                value: currentFocus,
                trend: focusTrend,
                lastUpdate: now.toISOString()
            },
            stress: {
                value: currentStress,
                trend: stressTrend,
                lastUpdate: now.toISOString()
            },
            mood: {
                value: currentMood,
                trend: moodTrend,
                lastUpdate: now.toISOString()
            },
            alerts: immediateAlerts,
        };
    }
    async getBenchmarkComparison(userId) {
        const userProfile = await this.profileRepo.findOne({ where: { userId } });
        if (!userProfile) {
            return null;
        }
        const allProfiles = await this.profileRepo.find({
            order: { riskScore: 'ASC' },
        });
        if (allProfiles.length < 10) {
            return null;
        }
        const riskScores = allProfiles.map(p => Number(p.riskScore)).sort((a, b) => a - b);
        const studyHours = allProfiles.map(p => p.sessionsLast30d * Number(p.avgSessionDurationMinutes) / 60).sort((a, b) => a - b);
        const burnoutScores = allProfiles.map(p => Number(p.burnoutRisk)).sort((a, b) => a - b);
        const userRiskScore = Number(userProfile.riskScore);
        const userStudyHours = userProfile.sessionsLast30d * Number(userProfile.avgSessionDurationMinutes) / 60;
        const userBurnoutRisk = Number(userProfile.burnoutRisk);
        const riskPercentile = this.calculatePercentile(riskScores, userRiskScore);
        const studyPercentile = this.calculatePercentile(studyHours, userStudyHours);
        const burnoutPercentile = this.calculatePercentile(burnoutScores, userBurnoutRisk);
        const avgRiskScore = riskScores.reduce((sum, s) => sum + s, 0) / riskScores.length;
        const avgStudyHours = studyHours.reduce((sum, s) => sum + s, 0) / studyHours.length;
        const avgBurnout = burnoutScores.reduce((sum, s) => sum + s, 0) / burnoutScores.length;
        const insights = [];
        if (userRiskScore > avgRiskScore * 1.2) {
            insights.push(`Risk score cao hơn ${Math.round((userRiskScore / avgRiskScore - 1) * 100)}% so với trung bình`);
        }
        if (userStudyHours > avgStudyHours * 1.2) {
            insights.push(`Bạn đang học nhiều hơn ${Math.round((userStudyHours / avgStudyHours - 1) * 100)}% so với người khác`);
        }
        if (riskPercentile > 75) {
            insights.push('Risk score cao hơn 75% người dùng - cần chú ý');
        }
        return {
            user: {
                riskScore: userRiskScore,
                studyHours: Number(userStudyHours.toFixed(1)),
                burnoutRisk: userBurnoutRisk,
            },
            benchmark: {
                riskScore: {
                    avg: Number(avgRiskScore.toFixed(1)),
                    percentile: riskPercentile
                },
                studyHours: {
                    avg: Number(avgStudyHours.toFixed(1)),
                    percentile: studyPercentile
                },
                burnoutRisk: {
                    avg: Number(avgBurnout.toFixed(1)),
                    percentile: burnoutPercentile
                },
            },
            insights,
        };
    }
    async buildHistoricalDataFixed(sessions) {
        return sessions.map(session => {
            const summary = session.summary;
            if (!summary) {
                return {
                    date: session.startedAt.toISOString().split('T')[0],
                    riskScore: 0,
                    mood: 50,
                    type: 'actual',
                };
            }
            const riskScore = this.calculateRiskScoreFromSummary(summary);
            return {
                date: session.startedAt.toISOString().split('T')[0],
                riskScore: Number(riskScore.toFixed(1)),
                mood: summary.mentalHealthScore,
                stress: summary.stressScore,
                focus: summary.focusScore,
                type: 'actual',
            };
        });
    }
    categorizeAlerts(alerts) {
        return {
            critical: alerts.filter(a => a.severity === 'critical' || a.severity === 'emergency'),
            warning: alerts.filter(a => a.severity === 'warning'),
            info: alerts.filter(a => a.severity === 'info'),
        };
    }
    calculateCurrentMood(sessions) {
        const recent = sessions.slice(-3);
        if (recent.length === 0)
            return 50;
        const summaries = recent.map(s => s.summary).filter(s => s !== null);
        if (summaries.length === 0)
            return 50;
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
        return avgMentalHealth;
    }
    calculateCurrentFocus(sessions) {
        const recent = sessions.slice(-3);
        if (recent.length === 0)
            return 50;
        const summaries = recent.map(s => s.summary).filter(s => s !== null);
        if (summaries.length === 0)
            return 50;
        const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        return avgFocus;
    }
    calculatePercentile(sortedArray, value) {
        const index = sortedArray.findIndex(v => v >= value);
        if (index === -1)
            return 100;
        return Math.round((index / sortedArray.length) * 100);
    }
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
};
exports.MentalHealthDashboardService = MentalHealthDashboardService;
exports.MentalHealthDashboardService = MentalHealthDashboardService = MentalHealthDashboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary, 'emotionDB')),
    __param(2, (0, typeorm_1.InjectRepository)(Mentals_healths_alert_entity_1.MentalHealthAlert, 'emotionDB')),
    __param(3, (0, typeorm_1.InjectRepository)(Mental_health_risk_profile_entity_1.MentalHealthRiskProfile, 'emotionDB')),
    __param(4, (0, typeorm_1.InjectRepository)(Intervention_log_entity_1.InterventionLog, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        Risk_profile_service_1.RiskProfileService,
        Alert_detection_service_1.AlertDetectionService,
        Intervention_service_1.InterventionService])
], MentalHealthDashboardService);
//# sourceMappingURL=mental-health-dashboard.service.js.map