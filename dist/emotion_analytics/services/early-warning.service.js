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
var EarlyWarningService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EarlyWarningService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_session_summary_entity_1 = require("../entities/emotion-session-summary.entity");
let EarlyWarningService = EarlyWarningService_1 = class EarlyWarningService {
    constructor(sessionRepo, summaryRepo) {
        this.sessionRepo = sessionRepo;
        this.summaryRepo = summaryRepo;
        this.logger = new common_1.Logger(EarlyWarningService_1.name);
        this.THRESHOLDS = {
            ENGAGEMENT_DROP: 0.30,
            ABANDONMENT_INCREASE: 0.40,
            DURATION_DROP: 0.25,
            MENTAL_HEALTH_DROP: 0.20,
            STRESS_INCREASE: 0.30,
            MIN_DAYS_FOR_ALERT: 7,
            TREND_IMPROVING_THRESHOLD: 5,
            CRISIS_THRESHOLD: 40,
            LEAD_TIME_DAYS: {
                MODERATE: 14,
                HIGH: 7,
                CRITICAL: 3,
            },
        };
    }
    async checkEarlyWarning(userId) {
        this.logger.log(`[EARLY WARNING] Checking for user ${userId}`);
        const baseline = await this.calculatePersonalBaseline(userId);
        if (!baseline) {
            this.logger.warn(`[EARLY WARNING] Insufficient data for baseline (user ${userId})`);
            return this.createNoDataResult(userId);
        }
        const current = await this.getCurrentMetrics(userId);
        if (current.sessionsUsed === 0) {
            this.logger.warn(`[EARLY WARNING] No recent data (user ${userId})`);
            return this.createNoDataResult(userId);
        }
        const signals = this.calculateLeadingIndicators(baseline, current);
        const temporalContext = await this.checkTemporalContext(userId, signals);
        const riskAssessment = this.assessRisk(signals, temporalContext);
        const leadTime = this.estimateLeadTime(current.avgMentalHealth, riskAssessment.riskLevel, temporalContext.trendDirection);
        const recommendation = this.generateRecommendation(riskAssessment.riskLevel, signals, temporalContext);
        this.logger.log(`[EARLY WARNING] User ${userId}: ${riskAssessment.earlyWarning ? '⚠️ WARNING' : '✅ OK'} | ` +
            `Risk: ${riskAssessment.riskLevel} | ` +
            `Confidence: ${riskAssessment.confidence}% | ` +
            `Lead Time: ${leadTime}d`);
        return {
            userId,
            earlyWarning: riskAssessment.earlyWarning,
            riskLevel: riskAssessment.riskLevel,
            confidence: riskAssessment.confidence,
            estimatedLeadTime: leadTime,
            signals,
            temporalContext,
            recommendation,
            calculatedAt: new Date(),
        };
    }
    calculateLeadingIndicators(baseline, current) {
        const signals = [];
        const engagementDeviation = (baseline.metrics.avgSessionsPerWeek - current.avgSessionsPerWeek) /
            baseline.metrics.avgSessionsPerWeek;
        const isEngagementAnomalous = engagementDeviation >= this.THRESHOLDS.ENGAGEMENT_DROP;
        signals.push({
            name: 'engagement_drop',
            current: Number(current.avgSessionsPerWeek.toFixed(2)),
            baseline: Number(baseline.metrics.avgSessionsPerWeek.toFixed(2)),
            deviation: Number(engagementDeviation.toFixed(3)),
            deviationPercent: Number((engagementDeviation * 100).toFixed(1)),
            isAnomalous: isEngagementAnomalous,
            weight: 0.35,
        });
        const abandonmentDeviation = (current.abandonmentRate - baseline.metrics.abandonmentRate) /
            (baseline.metrics.abandonmentRate || 0.01);
        const isAbandonmentAnomalous = abandonmentDeviation >= this.THRESHOLDS.ABANDONMENT_INCREASE;
        signals.push({
            name: 'abandonment_increase',
            current: Number((current.abandonmentRate * 100).toFixed(1)),
            baseline: Number((baseline.metrics.abandonmentRate * 100).toFixed(1)),
            deviation: Number(abandonmentDeviation.toFixed(3)),
            deviationPercent: Number((abandonmentDeviation * 100).toFixed(1)),
            isAnomalous: isAbandonmentAnomalous,
            weight: 0.30,
        });
        const durationDeviation = (baseline.metrics.avgSessionDuration - current.avgSessionDuration) /
            baseline.metrics.avgSessionDuration;
        const isDurationAnomalous = durationDeviation >= this.THRESHOLDS.DURATION_DROP;
        signals.push({
            name: 'duration_drop',
            current: Number(current.avgSessionDuration.toFixed(1)),
            baseline: Number(baseline.metrics.avgSessionDuration.toFixed(1)),
            deviation: Number(durationDeviation.toFixed(3)),
            deviationPercent: Number((durationDeviation * 100).toFixed(1)),
            isAnomalous: isDurationAnomalous,
            weight: 0.20,
        });
        const mhDeviation = (baseline.metrics.avgMentalHealth - current.avgMentalHealth) /
            baseline.metrics.avgMentalHealth;
        const isMHAnomalous = mhDeviation >= this.THRESHOLDS.MENTAL_HEALTH_DROP;
        signals.push({
            name: 'mental_health_drop',
            current: Number(current.avgMentalHealth.toFixed(1)),
            baseline: Number(baseline.metrics.avgMentalHealth.toFixed(1)),
            deviation: Number(mhDeviation.toFixed(3)),
            deviationPercent: Number((mhDeviation * 100).toFixed(1)),
            isAnomalous: isMHAnomalous,
            weight: 0.15,
        });
        return signals;
    }
    async calculatePersonalBaseline(userId) {
        const now = new Date();
        let baselineEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        let baselineStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        let sessions = await this.sessionRepo.find({
            where: {
                userId,
                startedAt: (0, typeorm_2.Between)(baselineStart, baselineEnd),
            },
            relations: ['summary'],
        });
        if (sessions.length < 5) {
            this.logger.debug(`[BASELINE] Primary period insufficient (${sessions.length} sessions), trying fallback period`);
            baselineEnd = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
            baselineStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            sessions = await this.sessionRepo.find({
                where: {
                    userId,
                    startedAt: (0, typeorm_2.Between)(baselineStart, baselineEnd),
                },
                relations: ['summary'],
            });
        }
        if (sessions.length < 5) {
            this.logger.debug(`[BASELINE] Insufficient data: ${sessions.length} sessions (need ≥5)`);
            return null;
        }
        const completedSessions = sessions.filter(s => s.status === emotion_session_entity_1.SessionStatus.COMPLETED);
        const abandonedSessions = sessions.filter(s => s.status === emotion_session_entity_1.SessionStatus.ABANDONED);
        const totalWeeks = (baselineEnd.getTime() - baselineStart.getTime()) /
            (7 * 24 * 60 * 60 * 1000);
        const avgSessionsPerWeek = sessions.length / totalWeeks;
        const avgSessionDuration = completedSessions.length > 0
            ? completedSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
                completedSessions.length / 60
            : 0;
        const abandonmentRate = sessions.length > 0
            ? abandonedSessions.length / sessions.length
            : 0;
        const summaries = sessions
            .map(s => s.summary)
            .filter(s => s !== null);
        const avgMentalHealth = summaries.length > 0
            ? summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length
            : 50;
        const avgStress = summaries.length > 0
            ? summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length
            : 50;
        const avgFocus = summaries.length > 0
            ? summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length
            : 50;
        this.logger.debug(`[BASELINE] User ${userId}: ${sessions.length} sessions | ` +
            `Period: ${baselineStart.toISOString().split('T')[0]} to ${baselineEnd.toISOString().split('T')[0]} | ` +
            `${avgSessionsPerWeek.toFixed(1)} sessions/week | ` +
            `${avgSessionDuration.toFixed(1)} min/session | ` +
            `${(abandonmentRate * 100).toFixed(1)}% abandoned`);
        return {
            userId,
            periodStart: baselineStart,
            periodEnd: baselineEnd,
            sessionsUsed: sessions.length,
            metrics: {
                avgSessionsPerWeek: Number(avgSessionsPerWeek.toFixed(2)),
                avgSessionDuration: Number(avgSessionDuration.toFixed(2)),
                abandonmentRate: Number(abandonmentRate.toFixed(4)),
                avgMentalHealth: Number(avgMentalHealth.toFixed(1)),
                avgStress: Number(avgStress.toFixed(1)),
                avgFocus: Number(avgFocus.toFixed(1)),
            },
            calculatedAt: new Date(),
        };
    }
    async getCurrentMetrics(userId) {
        const now = new Date();
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                startedAt: (0, typeorm_2.MoreThan)(last7Days),
            },
            relations: ['summary'],
        });
        const completedSessions = sessions.filter(s => s.status === emotion_session_entity_1.SessionStatus.COMPLETED);
        const abandonedSessions = sessions.filter(s => s.status === emotion_session_entity_1.SessionStatus.ABANDONED);
        const avgSessionsPerWeek = sessions.length;
        const avgSessionDuration = completedSessions.length > 0
            ? completedSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
                completedSessions.length / 60
            : 0;
        const abandonmentRate = sessions.length > 0
            ? abandonedSessions.length / sessions.length
            : 0;
        const summaries = sessions
            .map(s => s.summary)
            .filter(s => s !== null);
        const avgMentalHealth = summaries.length > 0
            ? summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length
            : 50;
        const avgStress = summaries.length > 0
            ? summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length
            : 50;
        return {
            sessionsUsed: sessions.length,
            avgSessionsPerWeek,
            avgSessionDuration,
            abandonmentRate,
            avgMentalHealth,
            avgStress,
        };
    }
    async checkTemporalContext(userId, signals) {
        const now = new Date();
        const last14Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                startedAt: (0, typeorm_2.MoreThan)(last14Days),
            },
            relations: ['summary'],
            order: { startedAt: 'ASC' },
        });
        if (sessions.length < 5) {
            return {
                isNewPattern: true,
                isPersistent: false,
                trendDirection: 'stable',
                daysObserved: 0,
            };
        }
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const firstWeekSessions = sessions.filter(s => s.startedAt < last7Days);
        const secondWeekSessions = sessions.filter(s => s.startedAt >= last7Days);
        const firstWeekSummaries = firstWeekSessions
            .map(s => s.summary)
            .filter(s => s !== null);
        const secondWeekSummaries = secondWeekSessions
            .map(s => s.summary)
            .filter(s => s !== null);
        if (firstWeekSummaries.length === 0 || secondWeekSummaries.length === 0) {
            return {
                isNewPattern: true,
                isPersistent: false,
                trendDirection: 'stable',
                daysObserved: secondWeekSessions.length,
            };
        }
        const firstWeekAvgMH = firstWeekSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / firstWeekSummaries.length;
        const secondWeekAvgMH = secondWeekSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / secondWeekSummaries.length;
        const change = secondWeekAvgMH - firstWeekAvgMH;
        const changePercent = (change / firstWeekAvgMH) * 100;
        let trendDirection;
        if (changePercent > this.THRESHOLDS.TREND_IMPROVING_THRESHOLD) {
            trendDirection = 'improving';
        }
        else if (changePercent < -this.THRESHOLDS.TREND_IMPROVING_THRESHOLD) {
            trendDirection = 'declining';
        }
        else {
            trendDirection = 'stable';
        }
        const anomalousSignals = signals.filter(s => s.isAnomalous);
        const isPersistent = secondWeekSessions.length >= this.THRESHOLDS.MIN_DAYS_FOR_ALERT &&
            anomalousSignals.length >= 2;
        const isNewPattern = secondWeekSessions.length < this.THRESHOLDS.MIN_DAYS_FOR_ALERT;
        return {
            isNewPattern,
            isPersistent,
            trendDirection,
            daysObserved: secondWeekSessions.length,
        };
    }
    assessRisk(signals, temporalContext) {
        const anomalousSignals = signals.filter(s => s.isAnomalous);
        const weightedRiskScore = signals.reduce((sum, signal) => {
            if (signal.isAnomalous) {
                return sum + (signal.deviationPercent * signal.weight);
            }
            return sum;
        }, 0);
        let riskModifier = 1.0;
        let confidenceBase = 70;
        if (temporalContext.isPersistent) {
            riskModifier = 1.3;
            confidenceBase = 85;
        }
        else if (temporalContext.isNewPattern) {
            riskModifier = 0.7;
            confidenceBase = 50;
        }
        if (temporalContext.trendDirection === 'improving') {
            riskModifier *= 0.5;
            confidenceBase = 60;
        }
        const finalRiskScore = weightedRiskScore * riskModifier;
        let riskLevel;
        let earlyWarning = false;
        if (finalRiskScore >= 40 && anomalousSignals.length >= 3) {
            riskLevel = 'critical';
            earlyWarning = true;
        }
        else if (finalRiskScore >= 25 && anomalousSignals.length >= 2) {
            riskLevel = 'high';
            earlyWarning = true;
        }
        else if (finalRiskScore >= 15 && anomalousSignals.length >= 2) {
            riskLevel = 'moderate';
            earlyWarning = temporalContext.isPersistent;
        }
        else {
            riskLevel = 'low';
            earlyWarning = false;
        }
        const signalConfidence = Math.min(anomalousSignals.length * 20, 100);
        const dataConfidence = Math.min(temporalContext.daysObserved * 10, 100);
        const confidence = Math.round((confidenceBase + signalConfidence + dataConfidence) / 3);
        return {
            earlyWarning,
            riskLevel,
            confidence: Math.max(40, Math.min(95, confidence)),
        };
    }
    estimateLeadTime(currentMH, riskLevel, trendDirection) {
        let leadTime;
        switch (riskLevel) {
            case 'critical':
                leadTime = this.THRESHOLDS.LEAD_TIME_DAYS.CRITICAL;
                break;
            case 'high':
                leadTime = this.THRESHOLDS.LEAD_TIME_DAYS.HIGH;
                break;
            case 'moderate':
                leadTime = this.THRESHOLDS.LEAD_TIME_DAYS.MODERATE;
                break;
            default:
                leadTime = 30;
        }
        const distanceFromCrisis = currentMH - this.THRESHOLDS.CRISIS_THRESHOLD;
        if (distanceFromCrisis < 10) {
            leadTime = Math.min(leadTime, 3);
        }
        else if (distanceFromCrisis < 20) {
            leadTime = Math.min(leadTime, 7);
        }
        if (trendDirection === 'declining') {
            leadTime = Math.max(1, Math.floor(leadTime * 0.7));
        }
        else if (trendDirection === 'improving') {
            leadTime = Math.ceil(leadTime * 1.5);
        }
        return leadTime;
    }
    generateRecommendation(riskLevel, signals, temporalContext) {
        const anomalousSignals = signals.filter(s => s.isAnomalous);
        if (!anomalousSignals.length) {
            return '✅ Không có dấu hiệu bất thường. Tiếp tục duy trì thói quen hiện tại.';
        }
        const topSignals = anomalousSignals
            .sort((a, b) => b.weight - a.weight)
            .slice(0, 2)
            .map(s => s.name.replace('_', ' '));
        if (riskLevel === 'critical') {
            return `🚨 CẢNH BÁO KHẨN: Phát hiện ${anomalousSignals.length} dấu hiệu xấu đi nghiêm trọng (${topSignals.join(', ')}). Cần can thiệp ngay để ngăn ngừa khủng hoảng sức khỏe tinh thần.`;
        }
        if (riskLevel === 'high') {
            return `⚠️ CẢNH BÁO: Phát hiện ${anomalousSignals.length} dấu hiệu lo ngại (${topSignals.join(', ')}). Nên điều chỉnh lịch học và tìm kiếm hỗ trợ trong 7-10 ngày tới.`;
        }
        if (riskLevel === 'moderate') {
            if (temporalContext.isPersistent) {
                return `⚡ THEO DÕI: Các dấu hiệu xấu đi đã kéo dài ${temporalContext.daysObserved} ngày (${topSignals.join(', ')}). Cần chú ý và có kế hoạch điều chỉnh.`;
            }
            else {
                return `👀 GHI NHẬN: Phát hiện một số thay đổi (${topSignals.join(', ')}). Đang theo dõi, chưa cần lo lắng.`;
            }
        }
        return '✅ Tình hình ổn định.';
    }
    createNoDataResult(userId) {
        return {
            userId,
            earlyWarning: false,
            riskLevel: 'low',
            confidence: 0,
            estimatedLeadTime: 0,
            signals: [],
            temporalContext: {
                isNewPattern: true,
                isPersistent: false,
                trendDirection: 'stable',
                daysObserved: 0,
            },
            recommendation: 'Chưa đủ dữ liệu để phân tích. ' +
                'Cần ít nhất 5 sessions trong 30 ngày trước (hoặc 14 ngày trước). ' +
                'Hãy hoàn thành thêm sessions để hệ thống có thể tính baseline cá nhân cho bạn.',
            calculatedAt: new Date(),
        };
    }
};
exports.EarlyWarningService = EarlyWarningService;
exports.EarlyWarningService = EarlyWarningService = EarlyWarningService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], EarlyWarningService);
//# sourceMappingURL=early-warning.service.js.map