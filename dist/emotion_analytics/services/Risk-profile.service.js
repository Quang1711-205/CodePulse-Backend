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
var RiskProfileService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskProfileService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Mental_health_risk_profile_entity_1 = require("../entities/Mental-health-risk-profile.entity");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_snapshot_entity_1 = require("../entities/emotion-snapshot.entity");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
let RiskProfileService = RiskProfileService_1 = class RiskProfileService {
    constructor(profileRepo, sessionRepo, alertRepo) {
        this.profileRepo = profileRepo;
        this.sessionRepo = sessionRepo;
        this.alertRepo = alertRepo;
        this.logger = new common_1.Logger(RiskProfileService_1.name);
        this.STRESS_LEVELS = {
            LOW: 40,
            MODERATE: 60,
            HIGH: 75,
        };
        this.BURNOUT_LEVELS = {
            LOW: 30,
            MODERATE: 50,
            HIGH: 70,
        };
        this.ENGAGEMENT = {
            EXCELLENT: 25,
            GOOD: 40,
            FAIR: 60,
            POOR: 75,
        };
    }
    async calculateRiskProfile(userId) {
        this.logger.log(`Calculating risk profile for user ${userId}`);
        const now = new Date();
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [sessions7d, sessions30d, alerts] = await Promise.all([
            this.sessionRepo.find({
                where: {
                    userId,
                    startedAt: (0, typeorm_2.MoreThan)(last7Days),
                },
                relations: ['summary'],
            }),
            this.sessionRepo.find({
                where: {
                    userId,
                    startedAt: (0, typeorm_2.MoreThan)(last30Days),
                },
                relations: ['summary'],
            }),
            this.alertRepo.find({
                where: {
                    userId,
                },
                order: { detectedAt: 'DESC' },
                take: 50,
            }),
        ]);
        if (sessions7d.length === 0) {
            this.logger.warn(`No sessions in last 7 days for user ${userId}`);
            return this.createMinimalProfile(userId, now);
        }
        const stressRisk = this.calculateStressRiskFixed(sessions7d);
        const burnoutRisk = this.calculateBurnoutRiskFixed(sessions7d, sessions30d);
        const engagementRisk = this.calculateEngagementRiskFixed(sessions30d, now);
        const stabilityRisk = this.calculateStabilityRiskFixed(sessions7d);
        const mentalHealthTrend7d = this.calculateMentalHealthTrendFixed(sessions7d);
        const mentalHealthTrend30d = this.calculateMentalHealthTrendFixed(sessions30d);
        const focusTrend7d = this.calculateFocusTrendFixed(sessions7d);
        const stressTrend7d = this.calculateStressTrendFixed(sessions7d);
        const sessionsLast7d = sessions7d.length;
        const sessionsLast30d = sessions30d.length;
        const avgSessionDuration = sessions7d.length > 0
            ? sessions7d.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
                sessions7d.length /
                60
            : 0;
        const abandonedCount = sessions30d.filter((s) => s.status === emotion_session_entity_1.SessionStatus.ABANDONED).length;
        const abandonedRate = sessions30d.length > 0 ? abandonedCount / sessions30d.length : 0;
        const hasConsistentStruggle = this.detectConsistentStruggleFixed(sessions7d);
        const hasDecliningPattern = mentalHealthTrend7d < -10;
        const hasIrregularSchedule = this.detectIrregularScheduleFixed(sessions30d);
        const hasExcessiveStudy = this.detectExcessiveStudyFixed(sessions7d);
        const lastPositiveSession = sessions30d
            .filter((s) => s.summary?.dominantEmotion === emotion_snapshot_entity_1.EmotionType.POSITIVE)
            .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];
        const daysSinceLastPositive = lastPositiveSession
            ? Math.floor((now.getTime() - lastPositiveSession.startedAt.getTime()) /
                (1000 * 60 * 60 * 24))
            : null;
        const consecutiveNegative = this.countConsecutiveNegativeSessionsFixed(sessions30d);
        const criticalAlerts = alerts.filter((a) => a.severity === Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL).length;
        const unresolvedAlerts = alerts.filter((a) => a.status === 'active' || a.status === 'acknowledged').length;
        const lastAlert = alerts[0];
        const riskScore = stressRisk * 0.30 +
            burnoutRisk * 0.30 +
            engagementRisk * 0.20 +
            stabilityRisk * 0.20;
        const overallRiskLevel = this.determineRiskLevelFixed(riskScore, criticalAlerts, consecutiveNegative);
        const recommendations = this.generateRecommendationsFixed({
            riskScore,
            stressRisk,
            burnoutRisk,
            engagementRisk,
            stabilityRisk,
            hasConsistentStruggle,
            hasDecliningPattern,
            daysSinceLastPositive,
            criticalAlerts,
            mentalHealthTrend7d,
        });
        const interventionNeeded = riskScore >= 75 ||
            criticalAlerts > 0 ||
            (hasDecliningPattern && stressRisk > 70) ||
            consecutiveNegative >= 5;
        let profile = await this.profileRepo.findOne({
            where: { userId },
        });
        if (!profile) {
            profile = this.profileRepo.create({ userId });
        }
        Object.assign(profile, {
            overallRiskLevel,
            riskScore: Number(riskScore.toFixed(2)),
            stressRisk: Number(stressRisk.toFixed(2)),
            burnoutRisk: Number(burnoutRisk.toFixed(2)),
            engagementRisk: Number(engagementRisk.toFixed(2)),
            stabilityRisk: Number(stabilityRisk.toFixed(2)),
            mentalHealthTrend7d: Number(mentalHealthTrend7d.toFixed(2)),
            mentalHealthTrend30d: Number(mentalHealthTrend30d.toFixed(2)),
            focusTrend7d: Number(focusTrend7d.toFixed(2)),
            stressTrend7d: Number(stressTrend7d.toFixed(2)),
            sessionsLast7d,
            sessionsLast30d,
            avgSessionDurationMinutes: Number(avgSessionDuration.toFixed(2)),
            abandonedSessionsRate: Number(abandonedRate.toFixed(4)),
            hasConsistentStruggle,
            hasDecliningPattern,
            hasIrregularSchedule,
            hasExcessiveStudy,
            daysSinceLastPositiveSession: daysSinceLastPositive,
            consecutiveNegativeSessions: consecutiveNegative,
            totalCriticalAlerts: criticalAlerts,
            unresolvedAlertsCount: unresolvedAlerts,
            lastAlertAt: lastAlert?.detectedAt || null,
            activeRecommendations: recommendations,
            interventionNeeded,
            lastCalculatedAt: now,
        });
        await this.profileRepo.save(profile);
        this.logger.log(`✅ Risk profile: ${overallRiskLevel} (${riskScore.toFixed(1)}) | Stress=${stressRisk.toFixed(1)} | Burnout=${burnoutRisk.toFixed(1)} | Engagement=${engagementRisk.toFixed(1)} | Stability=${stabilityRisk.toFixed(1)}`);
        return profile;
    }
    calculateStressRiskFixed(sessions) {
        if (sessions.length === 0)
            return 0;
        const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length === 0)
            return 0;
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const recentSummaries = summaries.slice(-3);
        const recentAvgStress = recentSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
            recentSummaries.length;
        const peakStress = Math.max(...summaries.map((s) => s.stressScore));
        const peakCount = summaries.filter((s) => s.stressScore > 75).length;
        const peakRatio = peakCount / summaries.length;
        const stressScores = summaries.map((s) => s.stressScore);
        const variance = this.calculateVariance(stressScores);
        const consistencyPenalty = Math.min(variance / 100, 20);
        const stressRisk = avgStress * 0.40 +
            recentAvgStress * 0.30 +
            peakStress * peakRatio * 0.20 +
            consistencyPenalty * 0.10;
        return Math.min(stressRisk, 100);
    }
    calculateBurnoutRiskFixed(sessions7d, sessions30d) {
        if (sessions7d.length === 0)
            return 0;
        const summaries7d = sessions7d.map((s) => s.summary).filter((s) => s !== null);
        const summaries30d = sessions30d.map((s) => s.summary).filter((s) => s !== null);
        if (summaries7d.length === 0)
            return 0;
        const avgStress7d = summaries7d.reduce((sum, s) => sum + s.stressScore, 0) /
            summaries7d.length;
        const avgMentalHealth7d = summaries7d.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            summaries7d.length;
        const exhaustionScore = (avgStress7d + (100 - avgMentalHealth7d)) / 2;
        const totalHours7d = sessions7d.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;
        const excessiveStudyScore = totalHours7d > 42 ? 50 : (totalHours7d / 42) * 25;
        const abandonedCount = sessions7d.filter((s) => s.status === emotion_session_entity_1.SessionStatus.ABANDONED).length;
        const abandonedRate = sessions7d.length > 0 ? abandonedCount / sessions7d.length : 0;
        const depersonalizationScore = excessiveStudyScore + abandonedRate * 50;
        let accomplishmentScore = 50;
        if (summaries30d.length >= 8) {
            const mid = Math.floor(summaries30d.length / 2);
            const earlier = summaries30d.slice(0, mid);
            const recent = summaries30d.slice(mid);
            const earlierAvgMH = earlier.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                earlier.length;
            const recentAvgMH = recent.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                recent.length;
            const decline = earlierAvgMH - recentAvgMH;
            accomplishmentScore = Math.max(0, Math.min(100, 50 + decline));
        }
        const burnoutRisk = exhaustionScore * 0.40 +
            depersonalizationScore * 0.30 +
            accomplishmentScore * 0.30;
        return Math.min(burnoutRisk, 100);
    }
    calculateEngagementRiskFixed(sessions, now) {
        if (sessions.length === 0)
            return 100;
        const expectedSessions = 15;
        const actualSessions = sessions.length;
        const frequencyScore = this.sigmoidScore(actualSessions, expectedSessions * 0.5, expectedSessions * 1.5, 100, 0);
        const abandonedCount = sessions.filter((s) => s.status === emotion_session_entity_1.SessionStatus.ABANDONED).length;
        const abandonedRate = actualSessions > 0 ? abandonedCount / actualSessions : 0;
        const abandonedScore = abandonedRate * 100;
        const lastSession = sessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];
        const daysSinceLast = Math.floor((now.getTime() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24));
        const recencyScore = Math.min((daysSinceLast / 14) * 100, 100);
        const engagementRisk = frequencyScore * 0.40 +
            abandonedScore * 0.30 +
            recencyScore * 0.30;
        return Math.min(engagementRisk, 100);
    }
    calculateStabilityRiskFixed(sessions) {
        if (sessions.length === 0)
            return 0;
        const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length === 0)
            return 0;
        const avgVolatility = summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
            summaries.length;
        const volatilityScore = avgVolatility * 100;
        const avgChanges = summaries.reduce((sum, s) => sum + s.emotionChanges, 0) /
            summaries.length;
        const changesScore = Math.min(avgChanges * 5, 100);
        const avgStability = summaries.reduce((sum, s) => sum + Number(s.avgStability), 0) /
            summaries.length;
        const stabilityScore = (1 - avgStability) * 100;
        const stabilityRisk = volatilityScore * 0.50 +
            changesScore * 0.30 +
            stabilityScore * 0.20;
        return Math.min(stabilityRisk, 100);
    }
    calculateMentalHealthTrendFixed(sessions) {
        if (sessions.length < 4)
            return 0;
        const sorted = sessions.sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
        const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length < 4)
            return 0;
        const weights = summaries.map((_, i) => i + 1);
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        const weightedScores = summaries.map((s, i) => s.mentalHealthScore * weights[i]);
        const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;
        const simpleAvg = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            summaries.length;
        return Number((weightedAvg - simpleAvg).toFixed(2));
    }
    calculateFocusTrendFixed(sessions) {
        if (sessions.length < 4)
            return 0;
        const sorted = sessions.sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
        const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length < 4)
            return 0;
        const weights = summaries.map((_, i) => i + 1);
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        const weightedScores = summaries.map((s, i) => s.focusScore * weights[i]);
        const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;
        const simpleAvg = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        return Number((weightedAvg - simpleAvg).toFixed(2));
    }
    calculateStressTrendFixed(sessions) {
        if (sessions.length < 4)
            return 0;
        const sorted = sessions.sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
        const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length < 4)
            return 0;
        const weights = summaries.map((_, i) => i + 1);
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        const weightedScores = summaries.map((s, i) => s.stressScore * weights[i]);
        const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;
        const simpleAvg = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        return Number((weightedAvg - simpleAvg).toFixed(2));
    }
    detectConsistentStruggleFixed(sessions) {
        if (sessions.length < 3)
            return false;
        const sorted = sessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
        let consecutive = 0;
        for (const session of sorted.slice(0, 5)) {
            if (session.summary?.dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
                consecutive++;
            }
            else {
                break;
            }
        }
        return consecutive >= 3;
    }
    detectIrregularScheduleFixed(sessions) {
        if (sessions.length < 5)
            return false;
        const sorted = sessions.sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
        const intervals = [];
        for (let i = 1; i < sorted.length; i++) {
            const interval = (sorted[i].startedAt.getTime() - sorted[i - 1].startedAt.getTime()) /
                (1000 * 60 * 60 * 24);
            intervals.push(interval);
        }
        const mean = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
        const stdDev = Math.sqrt(this.calculateVariance(intervals));
        const cv = stdDev / mean;
        return cv > 1.0;
    }
    detectExcessiveStudyFixed(sessions) {
        const totalHours = sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;
        return totalHours > 42;
    }
    countConsecutiveNegativeSessionsFixed(sessions) {
        const sorted = sessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
        let count = 0;
        for (const session of sorted) {
            if (session.summary?.dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
                count++;
            }
            else {
                break;
            }
        }
        return count;
    }
    determineRiskLevelFixed(riskScore, criticalAlerts, consecutiveNegative) {
        if (criticalAlerts >= 2 || consecutiveNegative >= 7) {
            return Mental_health_risk_profile_entity_1.RiskLevel.SEVERE;
        }
        if (criticalAlerts >= 1 || consecutiveNegative >= 5) {
            return Mental_health_risk_profile_entity_1.RiskLevel.HIGH;
        }
        if (riskScore >= 75)
            return Mental_health_risk_profile_entity_1.RiskLevel.SEVERE;
        if (riskScore >= 50)
            return Mental_health_risk_profile_entity_1.RiskLevel.HIGH;
        if (riskScore >= 25)
            return Mental_health_risk_profile_entity_1.RiskLevel.MODERATE;
        return Mental_health_risk_profile_entity_1.RiskLevel.LOW;
    }
    generateRecommendationsFixed(params) {
        const recommendations = [];
        if (params.riskScore >= 75 || params.criticalAlerts >= 2) {
            recommendations.push('🚨 KHẨN CẤP: Nguy cơ sức khỏe tinh thần rất cao - Tìm kiếm hỗ trợ chuyên môn ngay');
        }
        if (params.burnoutRisk >= 70) {
            recommendations.push('⚠️ Nguy cơ kiệt sức cao - Nghỉ ngơi hoàn toàn 3-5 ngày');
        }
        if (params.stressRisk >= 75) {
            recommendations.push('😓 Stress quá cao - Dừng học ngay và thực hành kỹ thuật thư giãn');
        }
        if (params.stressRisk >= 60 && params.stressRisk < 75) {
            recommendations.push('Giảm thời gian học xuống 3-4 giờ/ngày');
        }
        if (params.engagementRisk >= 60) {
            recommendations.push('Thiết lập lại động lực - Bắt đầu với các bài dễ để lấy lại tự tin');
        }
        if (params.stabilityRisk >= 60) {
            recommendations.push('Cảm xúc không ổn định - Chia nhỏ bài tập và tránh học khi mệt mỏi');
        }
        if (params.hasConsistentStruggle) {
            recommendations.push('Gặp khó khăn liên tục - Thay đổi phương pháp học hoặc tìm mentor');
        }
        if (params.hasDecliningPattern && params.mentalHealthTrend7d < -15) {
            recommendations.push('Sức khỏe tinh thần suy giảm nghiêm trọng - Xem xét lại toàn bộ chiến lược học tập');
        }
        if (params.daysSinceLastPositive !== null &&
            params.daysSinceLastPositive > 14) {
            recommendations.push('Lâu không có trải nghiệm tích cực - Thử các bài dễ hơn hoặc chủ đề mới');
        }
        if (params.engagementRisk >= 40 && params.engagementRisk < 60) {
            recommendations.push('Duy trì tần suất học tập đều đặn 4-5 sessions/tuần');
        }
        if (recommendations.length === 0) {
            if (params.riskScore < 25) {
                recommendations.push('✅ Tuyệt vời! Tiếp tục duy trì thói quen học tập lành mạnh');
            }
            else {
                recommendations.push('Trạng thái ổn định - Chú ý cân bằng giữa học tập và nghỉ ngơi');
            }
        }
        return recommendations.slice(0, 5);
    }
    createMinimalProfile(userId, now) {
        const profile = this.profileRepo.create({
            userId,
            overallRiskLevel: Mental_health_risk_profile_entity_1.RiskLevel.LOW,
            riskScore: 0,
            stressRisk: 0,
            burnoutRisk: 0,
            engagementRisk: 100,
            stabilityRisk: 0,
            mentalHealthTrend7d: 0,
            mentalHealthTrend30d: 0,
            focusTrend7d: 0,
            stressTrend7d: 0,
            sessionsLast7d: 0,
            sessionsLast30d: 0,
            avgSessionDurationMinutes: 0,
            abandonedSessionsRate: 0,
            hasConsistentStruggle: false,
            hasDecliningPattern: false,
            hasIrregularSchedule: false,
            hasExcessiveStudy: false,
            daysSinceLastPositiveSession: null,
            consecutiveNegativeSessions: 0,
            totalCriticalAlerts: 0,
            unresolvedAlertsCount: 0,
            lastAlertAt: null,
            activeRecommendations: ['Bắt đầu học để hệ thống có thể đánh giá sức khỏe tinh thần'],
            interventionNeeded: false,
            lastCalculatedAt: now,
        });
        return profile;
    }
    calculateVariance(values) {
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
        return squaredDiffs.reduce((sum, d) => sum + d, 0) / values.length;
    }
    sigmoidScore(value, lowThreshold, highThreshold, maxScore, minScore) {
        const normalized = (value - lowThreshold) / (highThreshold - lowThreshold);
        const clamped = Math.max(0, Math.min(1, normalized));
        const inverted = 1 - clamped;
        return minScore + inverted * (maxScore - minScore);
    }
    async getUserRiskProfile(userId) {
        return this.profileRepo.findOne({
            where: { userId },
        });
    }
    async getHighRiskUsers() {
        return this.profileRepo.find({
            where: [
                { overallRiskLevel: Mental_health_risk_profile_entity_1.RiskLevel.HIGH },
                { overallRiskLevel: Mental_health_risk_profile_entity_1.RiskLevel.SEVERE },
            ],
            order: {
                riskScore: 'DESC',
            },
        });
    }
    async getBaselineComparison(userId) {
        this.logger.log(`Calculating baseline comparison for user ${userId}`);
        const now = new Date();
        const currentWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const currentSessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.MoreThan)(currentWeekStart),
            },
            relations: ['summary'],
        });
        const baselineEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const baselineStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        const baselineSessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.MoreThan)(baselineStart),
            },
            relations: ['summary'],
        });
        const filteredBaselineSessions = baselineSessions.filter((s) => s.startedAt <= baselineEnd);
        if (currentSessions.length === 0) {
            return {
                userId,
                hasBaseline: false,
                message: 'Không có dữ liệu tuần hiện tại',
                comparison: null,
            };
        }
        if (filteredBaselineSessions.length < 5) {
            return {
                userId,
                hasBaseline: false,
                message: 'Chưa đủ dữ liệu lịch sử để tính baseline (cần ít nhất 5 sessions cách đây 30-90 ngày)',
                comparison: null,
            };
        }
        const currentMetrics = this.calculateAverageMetrics(currentSessions);
        const baselineMetrics = this.calculateAverageMetrics(filteredBaselineSessions);
        const comparison = {
            mentalHealth: {
                current: currentMetrics.mentalHealth,
                baseline: baselineMetrics.mentalHealth,
                deviation: Number((currentMetrics.mentalHealth - baselineMetrics.mentalHealth).toFixed(1)),
                deviationPercent: Number((((currentMetrics.mentalHealth - baselineMetrics.mentalHealth) /
                    baselineMetrics.mentalHealth) *
                    100).toFixed(1)),
                status: this.getDeviationStatus(currentMetrics.mentalHealth - baselineMetrics.mentalHealth),
            },
            focus: {
                current: currentMetrics.focus,
                baseline: baselineMetrics.focus,
                deviation: Number((currentMetrics.focus - baselineMetrics.focus).toFixed(1)),
                deviationPercent: Number((((currentMetrics.focus - baselineMetrics.focus) /
                    baselineMetrics.focus) *
                    100).toFixed(1)),
                status: this.getDeviationStatus(currentMetrics.focus - baselineMetrics.focus),
            },
            stress: {
                current: currentMetrics.stress,
                baseline: baselineMetrics.stress,
                deviation: Number((currentMetrics.stress - baselineMetrics.stress).toFixed(1)),
                deviationPercent: Number((((currentMetrics.stress - baselineMetrics.stress) /
                    baselineMetrics.stress) *
                    100).toFixed(1)),
                status: this.getStressDeviationStatus(currentMetrics.stress - baselineMetrics.stress),
            },
            emotionalStability: {
                current: currentMetrics.volatility,
                baseline: baselineMetrics.volatility,
                deviation: Number((currentMetrics.volatility - baselineMetrics.volatility).toFixed(2)),
                status: this.getStabilityDeviationStatus(currentMetrics.volatility - baselineMetrics.volatility),
            },
            sessionFrequency: {
                current: currentSessions.length,
                baseline: Math.round(filteredBaselineSessions.length / 8.57),
                deviation: currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57),
                status: this.getFrequencyDeviationStatus(currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57)),
            },
        };
        const insights = this.generateBaselineInsights(comparison);
        const recommendations = this.generateBaselineRecommendations(comparison);
        return {
            userId,
            hasBaseline: true,
            baselinePeriod: {
                startDate: baselineStart.toISOString(),
                endDate: baselineEnd.toISOString(),
                sessionsUsed: filteredBaselineSessions.length,
            },
            currentPeriod: {
                startDate: currentWeekStart.toISOString(),
                endDate: now.toISOString(),
                sessionsUsed: currentSessions.length,
            },
            comparison,
            insights,
            recommendations,
            calculatedAt: now.toISOString(),
        };
    }
    calculateAverageMetrics(sessions) {
        const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
        if (summaries.length === 0) {
            return {
                mentalHealth: 0,
                focus: 0,
                stress: 0,
                volatility: 0,
            };
        }
        return {
            mentalHealth: Math.round(summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                summaries.length),
            focus: Math.round(summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length),
            stress: Math.round(summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length),
            volatility: Number((summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
                summaries.length).toFixed(2)),
        };
    }
    getDeviationStatus(deviation) {
        if (deviation > 15)
            return 'much_better';
        if (deviation > 5)
            return 'better';
        if (deviation >= -5)
            return 'normal';
        if (deviation >= -15)
            return 'worse';
        return 'much_worse';
    }
    getStressDeviationStatus(deviation) {
        if (deviation < -15)
            return 'much_better';
        if (deviation < -5)
            return 'better';
        if (deviation <= 5)
            return 'normal';
        if (deviation <= 15)
            return 'worse';
        return 'much_worse';
    }
    getStabilityDeviationStatus(deviation) {
        if (deviation < -0.2)
            return 'much_better';
        if (deviation < -0.1)
            return 'better';
        if (deviation <= 0.1)
            return 'normal';
        if (deviation <= 0.2)
            return 'worse';
        return 'much_worse';
    }
    getFrequencyDeviationStatus(deviation) {
        if (deviation > 3)
            return 'much_more';
        if (deviation > 1)
            return 'more';
        if (deviation >= -1)
            return 'normal';
        if (deviation >= -3)
            return 'less';
        return 'much_less';
    }
    generateBaselineInsights(comparison) {
        const insights = [];
        if (comparison.mentalHealth.status === 'much_better') {
            insights.push(`🎉 Sức khỏe tinh thần cải thiện ${comparison.mentalHealth.deviation} điểm so với baseline`);
        }
        else if (comparison.mentalHealth.status === 'much_worse') {
            insights.push(`⚠️ Sức khỏe tinh thần giảm ${Math.abs(comparison.mentalHealth.deviation)} điểm so với baseline`);
        }
        if (comparison.focus.status === 'much_worse') {
            insights.push(`🎯 Độ tập trung giảm ${Math.abs(comparison.focus.deviation)} điểm - cần điều chỉnh`);
        }
        else if (comparison.focus.status === 'much_better') {
            insights.push(`💪 Độ tập trung cải thiện đáng kể (+${comparison.focus.deviation} điểm)`);
        }
        if (comparison.stress.status === 'much_worse') {
            insights.push(`😓 Stress tăng ${comparison.stress.deviation} điểm - cao hơn bình thường`);
        }
        else if (comparison.stress.status === 'much_better') {
            insights.push(`😌 Stress giảm ${Math.abs(comparison.stress.deviation)} điểm - tốt hơn baseline`);
        }
        if (comparison.emotionalStability.status === 'much_worse') {
            insights.push('🎭 Cảm xúc dao động nhiều hơn bình thường');
        }
        else if (comparison.emotionalStability.status === 'much_better') {
            insights.push('😊 Cảm xúc ổn định hơn so với baseline');
        }
        if (comparison.sessionFrequency.status === 'much_less') {
            insights.push(`📉 Học ít hơn bình thường (${comparison.sessionFrequency.deviation} sessions)`);
        }
        else if (comparison.sessionFrequency.status === 'much_more') {
            insights.push(`📈 Học nhiều hơn bình thường (+${comparison.sessionFrequency.deviation} sessions)`);
        }
        const negativeSignals = [
            comparison.mentalHealth.status === 'much_worse',
            comparison.focus.status === 'much_worse',
            comparison.stress.status === 'much_worse',
            comparison.emotionalStability.status === 'much_worse',
        ].filter(Boolean).length;
        if (negativeSignals >= 3) {
            insights.push('⚠️ Nhiều chỉ số xấu đi - cần quan tâm ngay');
        }
        if (insights.length === 0) {
            insights.push('✅ Các chỉ số tương đương với baseline - ổn định');
        }
        return insights;
    }
    generateBaselineRecommendations(comparison) {
        const recommendations = [];
        if (comparison.mentalHealth.status === 'much_worse' || comparison.mentalHealth.status === 'worse') {
            recommendations.push('Xem xét lại phương pháp học tập - có thể đang quá sức');
            recommendations.push('Tăng thời gian nghỉ ngơi giữa các sessions');
        }
        if (comparison.focus.status === 'much_worse' || comparison.focus.status === 'worse') {
            recommendations.push('Cải thiện môi trường học tập - loại bỏ yếu tố gây phân tâm');
            recommendations.push('Thử kỹ thuật Pomodoro để tăng tập trung');
        }
        if (comparison.stress.status === 'much_worse' || comparison.stress.status === 'worse') {
            recommendations.push('Giảm thời lượng học mỗi ngày');
            recommendations.push('Thực hành kỹ thuật giảm stress (thở sâu, meditation)');
        }
        if (comparison.emotionalStability.status === 'much_worse' || comparison.emotionalStability.status === 'worse') {
            recommendations.push('Chia nhỏ bài tập thành các phần dễ quản lý hơn');
            recommendations.push('Tránh học vào thời điểm mệt mỏi');
        }
        if (comparison.sessionFrequency.status === 'much_less') {
            recommendations.push('Thiết lập lịch học cố định để duy trì tần suất');
        }
        else if (comparison.sessionFrequency.status === 'much_more') {
            recommendations.push('Cân nhắc giảm số lượng sessions để tránh kiệt sức');
        }
        if (comparison.mentalHealth.status === 'much_better' &&
            comparison.stress.status === 'much_better') {
            recommendations.push('🎉 Bạn đang làm rất tốt! Tiếp tục duy trì');
        }
        if (recommendations.length === 0) {
            recommendations.push('Tiếp tục duy trì thói quen hiện tại');
        }
        return recommendations;
    }
};
exports.RiskProfileService = RiskProfileService;
exports.RiskProfileService = RiskProfileService = RiskProfileService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(Mental_health_risk_profile_entity_1.MentalHealthRiskProfile, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __param(2, (0, typeorm_1.InjectRepository)(Mentals_healths_alert_entity_1.MentalHealthAlert, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], RiskProfileService);
//# sourceMappingURL=Risk-profile.service.js.map