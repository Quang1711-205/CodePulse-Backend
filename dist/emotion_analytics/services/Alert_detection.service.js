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
var AlertDetectionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertDetectionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_snapshot_entity_1 = require("../entities/emotion-snapshot.entity");
const emotion_session_summary_entity_1 = require("../entities/emotion-session-summary.entity");
let AlertDetectionService = AlertDetectionService_1 = class AlertDetectionService {
    constructor(alertRepo, sessionRepo, snapshotRepo, summaryRepo) {
        this.alertRepo = alertRepo;
        this.sessionRepo = sessionRepo;
        this.snapshotRepo = snapshotRepo;
        this.summaryRepo = summaryRepo;
        this.logger = new common_1.Logger(AlertDetectionService_1.name);
        this.THRESHOLDS = {
            STRESS_SPIKE: 75,
            PROLONGED_NEGATIVE_MINUTES: 25,
            LOW_FOCUS: 30,
            HIGH_VOLATILITY: 0.7,
            DECLINING_HEALTH_DROP: -20,
            CONSECUTIVE_NEGATIVE: 5,
            ABANDONED_RATE: 0.35,
            LOW_ENGAGEMENT_DAYS: 10,
            EXCESSIVE_HOURS_PER_DAY: 7,
            BURNOUT_RISK: 70,
            CRITICAL_MENTAL_HEALTH: 25,
            RECENT_SESSIONS_COUNT: 3,
            TREND_WEIGHT_RECENT: 0.6,
            TREND_WEIGHT_OVERALL: 0.4,
        };
    }
    async detectStressSpike(sessionId, summary) {
        if (summary.stressScore <= this.THRESHOLDS.STRESS_SPIKE) {
            return null;
        }
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
        });
        const severity = summary.stressScore >= 85
            ? Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL
            : Mentals_healths_alert_entity_1.AlertSeverity.WARNING;
        return this.createAlert({
            userId: session.userId,
            sessionId,
            alertType: Mentals_healths_alert_entity_1.AlertType.STRESS_SPIKE,
            severity,
            message: `Mức độ căng thẳng cao (${summary.stressScore}/100) trong phiên học này`,
            metadata: {
                stress_score: summary.stressScore,
                threshold: this.THRESHOLDS.STRESS_SPIKE,
                negative_percentage: summary.emotionDistribution.negative,
                session_duration_minutes: Math.round((session.durationSeconds || 0) / 60),
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Nghỉ giải lao ngay',
                    description: 'Hãy nghỉ 15-20 phút, rời khỏi màn hình, thở sâu hoặc vận động nhẹ',
                },
                {
                    priority: 'medium',
                    action: 'Đánh giá độ khó bài tập',
                    description: 'Bài này có thể quá khó. Thử chia nhỏ hoặc tìm tài liệu hỗ trợ',
                },
                {
                    priority: 'low',
                    action: 'Kỹ thuật giảm stress',
                    description: 'Thử kỹ thuật thở 4-7-8: Hít vào 4s, giữ 7s, thở ra 8s',
                },
            ],
            riskScore: Math.min(summary.stressScore, 100),
        });
    }
    async detectProlongedNegative(sessionId, snapshots) {
        let currentStreak = 0;
        let maxStreak = 0;
        let streakStartIdx = 0;
        let maxStreakStartIdx = 0;
        let currentStreakStart = 0;
        snapshots.forEach((snapshot, index) => {
            if (snapshot.emotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
                if (currentStreak === 0) {
                    currentStreakStart = index;
                }
                currentStreak++;
                if (currentStreak > maxStreak) {
                    maxStreak = currentStreak;
                    maxStreakStartIdx = currentStreakStart;
                    streakStartIdx = currentStreakStart;
                }
            }
            else {
                currentStreak = 0;
            }
        });
        if (maxStreak === 0)
            return null;
        const streakStartTime = Number(snapshots[maxStreakStartIdx]?.elapsedSeconds || 0);
        const streakEndTime = Number(snapshots[Math.min(maxStreakStartIdx + maxStreak - 1, snapshots.length - 1)]?.elapsedSeconds || 0);
        const durationSeconds = streakEndTime - streakStartTime;
        const durationMinutes = durationSeconds / 60;
        if (durationMinutes < this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES) {
            return null;
        }
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
        });
        const severity = durationMinutes >= 25
            ? Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL
            : Mentals_healths_alert_entity_1.AlertSeverity.WARNING;
        return this.createAlert({
            userId: session.userId,
            sessionId,
            alertType: Mentals_healths_alert_entity_1.AlertType.PROLONGED_NEGATIVE,
            severity,
            message: `Trạng thái tiêu cực kéo dài ${Math.round(durationMinutes)} phút liên tục`,
            metadata: {
                duration_minutes: Math.round(durationMinutes),
                consecutive_snapshots: maxStreak,
                threshold_minutes: this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES,
                start_time: streakStartTime,
                end_time: streakEndTime,
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Dừng ngay lập tức',
                    description: 'Bạn đang gặp khó khăn quá nhiều. Hãy nghỉ và quay lại sau',
                },
                {
                    priority: 'high',
                    action: 'Tìm kiếm hỗ trợ',
                    description: 'Hỏi mentor, xem hướng dẫn, hoặc tham gia community để được giúp đỡ',
                    resources: [
                        { type: 'link', url: '/help/mentors', title: 'Tìm Mentor' },
                        { type: 'link', url: '/community', title: 'Diễn đàn hỏi đáp' },
                    ],
                },
                {
                    priority: 'medium',
                    action: 'Thay đổi cách tiếp cận',
                    description: 'Thử học từ nguồn khác hoặc làm bài dễ hơn trước',
                },
            ],
            riskScore: Math.min(durationMinutes * 4, 100),
        });
    }
    async detectLowFocus(sessionId, summary) {
        if (summary.focusScore >= this.THRESHOLDS.LOW_FOCUS) {
            return null;
        }
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
        });
        return this.createAlert({
            userId: session.userId,
            sessionId,
            alertType: Mentals_healths_alert_entity_1.AlertType.LOW_FOCUS,
            severity: Mentals_healths_alert_entity_1.AlertSeverity.INFO,
            message: `Độ tập trung thấp (${summary.focusScore}/100) trong phiên này`,
            metadata: {
                focus_score: summary.focusScore,
                avg_confidence: Number(summary.avgConfidence),
                avg_stability: Number(summary.avgStability),
            },
            recommendations: [
                {
                    priority: 'medium',
                    action: 'Loại bỏ phiền nhiễu',
                    description: 'Tắt thông báo, đóng các tab không cần thiết, tìm không gian yên tĩnh',
                },
                {
                    priority: 'medium',
                    action: 'Kỹ thuật Pomodoro',
                    description: 'Học tập theo chu kỳ 25 phút tập trung + 5 phút nghỉ',
                },
            ],
            riskScore: 100 - summary.focusScore,
        });
    }
    async detectEmotionalInstability(sessionId, summary) {
        if (Number(summary.emotionalVolatility) <= this.THRESHOLDS.HIGH_VOLATILITY) {
            return null;
        }
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
        });
        return this.createAlert({
            userId: session.userId,
            sessionId,
            alertType: Mentals_healths_alert_entity_1.AlertType.EMOTIONAL_INSTABILITY,
            severity: Mentals_healths_alert_entity_1.AlertSeverity.WARNING,
            message: `Cảm xúc dao động mạnh (${summary.emotionChanges} lần thay đổi)`,
            metadata: {
                volatility: Number(summary.emotionalVolatility),
                emotion_changes: summary.emotionChanges,
                threshold: this.THRESHOLDS.HIGH_VOLATILITY,
            },
            recommendations: [
                {
                    priority: 'medium',
                    action: 'Ổn định tâm lý',
                    description: 'Bài này gây nhiều biến động cảm xúc. Hãy thử tiếp cận từng bước một',
                },
                {
                    priority: 'low',
                    action: 'Kỹ thuật grounding',
                    description: 'Tập trung vào hơi thở, cảm nhận môi trường xung quanh',
                },
            ],
            riskScore: Math.min(Number(summary.emotionalVolatility) * 100, 100),
        });
    }
    async analyzeSessionCompletion(sessionId) {
        const alerts = [];
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
            relations: ['summary', 'snapshots'],
        });
        if (!session || !session.summary) {
            return [];
        }
        const detections = await Promise.all([
            this.detectStressSpike(sessionId, session.summary),
            this.detectProlongedNegative(sessionId, session.snapshots),
            this.detectLowFocus(sessionId, session.summary),
            this.detectEmotionalInstability(sessionId, session.summary),
        ]);
        return detections.filter((alert) => alert !== null);
    }
    async detectBurnoutRisk(userId) {
        const last7Days = new Date();
        last7Days.setDate(last7Days.getDate() - 7);
        const recentSessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.MoreThan)(last7Days),
            },
            relations: ['summary'],
            order: { startedAt: 'DESC' },
        });
        if (recentSessions.length < 3) {
            return null;
        }
        const summaries = recentSessions
            .map((s) => s.summary)
            .filter((s) => s !== null);
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const highStress = avgStress > 65;
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            summaries.length;
        const lowMentalHealth = avgMentalHealth < 35;
        const totalStudyHours = recentSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
            3600;
        const excessiveStudy = totalStudyHours > this.THRESHOLDS.EXCESSIVE_HOURS_PER_DAY * 7;
        const negativeRate = summaries.filter((s) => s.dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE)
            .length / summaries.length;
        const highNegativeRate = negativeRate > 0.65;
        const recentThree = summaries.slice(0, 3);
        const avgRecentMH = recentThree.reduce((sum, s) => sum + s.mentalHealthScore, 0) / recentThree.length;
        const decliningPerformance = avgRecentMH < avgMentalHealth - 10;
        const indicators = [
            highStress,
            lowMentalHealth,
            excessiveStudy,
            highNegativeRate,
            decliningPerformance,
        ].filter(Boolean).length;
        if (indicators < 3) {
            return null;
        }
        const severity = indicators >= 4 ? Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL : Mentals_healths_alert_entity_1.AlertSeverity.WARNING;
        return this.createAlert({
            userId,
            alertType: Mentals_healths_alert_entity_1.AlertType.BURNOUT_RISK,
            severity,
            message: `Phát hiện ${indicators}/5 dấu hiệu nguy cơ kiệt sức trong 7 ngày qua`,
            metadata: {
                avg_stress: Math.round(avgStress),
                avg_mental_health: Math.round(avgMentalHealth),
                total_study_hours: Math.round(totalStudyHours * 10) / 10,
                negative_rate: Math.round(negativeRate * 100),
                indicators_count: indicators,
                indicators_detail: {
                    high_stress: highStress,
                    low_mental_health: lowMentalHealth,
                    excessive_study: excessiveStudy,
                    high_negative_rate: highNegativeRate,
                    declining_performance: decliningPerformance,
                },
                affected_sessions: recentSessions.map((s) => s.id),
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Nghỉ ngơi dài hạn',
                    description: 'Bạn cần nghỉ ngơi ít nhất 3-5 ngày để phục hồi năng lượng',
                },
                {
                    priority: 'high',
                    action: 'Điều chỉnh lịch học',
                    description: 'Giảm thời gian học xuống còn 3-4 giờ/ngày',
                },
                {
                    priority: 'medium',
                    action: 'Tìm kiếm hỗ trợ chuyên môn',
                    description: 'Cân nhắc nói chuyện với counselor hoặc chuyên gia tâm lý',
                    resources: [
                        { type: 'link', url: '/support/counseling', title: 'Tư vấn tâm lý' },
                    ],
                },
            ],
            riskScore: Math.min(indicators * 20 + avgStress * 0.5, 100),
        });
    }
    async detectDecliningMentalHealth(userId) {
        const last14Days = new Date();
        last14Days.setDate(last14Days.getDate() - 14);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.MoreThan)(last14Days),
            },
            relations: ['summary'],
            order: { startedAt: 'ASC' },
        });
        if (sessions.length < 6) {
            return null;
        }
        const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
        const recentCount = Math.min(this.THRESHOLDS.RECENT_SESSIONS_COUNT, summaries.length);
        const recentSessions = summaries.slice(-recentCount);
        const earlierCount = Math.min(recentCount, summaries.length - recentCount);
        const earlierSessions = summaries.slice(0, earlierCount);
        const avgRecentMH = recentSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            recentSessions.length;
        const avgEarlierMH = earlierSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            earlierSessions.length;
        const decline = avgEarlierMH - avgRecentMH;
        if (decline < this.THRESHOLDS.DECLINING_HEALTH_DROP) {
            return null;
        }
        if (avgRecentMH >= 60) {
            this.logger.debug(`Decline detected but recent MH is good (${avgRecentMH}). No alert.`);
            return null;
        }
        const severity = decline > 30 || avgRecentMH < 30
            ? Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL
            : Mentals_healths_alert_entity_1.AlertSeverity.WARNING;
        return this.createAlert({
            userId,
            alertType: Mentals_healths_alert_entity_1.AlertType.DECLINING_MENTAL_HEALTH,
            severity,
            message: `Sức khỏe tinh thần giảm ${Math.round(decline)} điểm trong 14 ngày qua (hiện tại: ${Math.round(avgRecentMH)})`,
            metadata: {
                decline_amount: Math.round(decline),
                avg_earlier: Math.round(avgEarlierMH),
                avg_recent: Math.round(avgRecentMH),
                threshold: this.THRESHOLDS.DECLINING_HEALTH_DROP,
                recent_sessions_count: recentCount,
                earlier_sessions_count: earlierCount,
                total_sessions: summaries.length,
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Xem xét lại chiến lược học tập',
                    description: 'Có gì đó không ổn. Hãy đánh giá lại cách học của bạn',
                },
                {
                    priority: 'high',
                    action: 'Tìm kiếm hỗ trợ',
                    description: 'Đừng ngần ngại xin giúp đỡ từ mentor hoặc bạn bè',
                },
                {
                    priority: 'medium',
                    action: 'Chăm sóc bản thân',
                    description: 'Đảm bảo ngủ đủ giấc, ăn uống lành mạnh, vận động',
                },
            ],
            riskScore: Math.min(decline * 2.5 + (100 - avgRecentMH), 100),
        });
    }
    async detectConsistentStruggle(userId) {
        const last10Sessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
            },
            relations: ['summary'],
            order: { startedAt: 'DESC' },
            take: 10,
        });
        if (last10Sessions.length < 5) {
            return null;
        }
        let consecutiveNegative = 0;
        for (const session of last10Sessions) {
            if (session.summary &&
                session.summary.dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
                consecutiveNegative++;
            }
            else {
                break;
            }
        }
        if (consecutiveNegative < this.THRESHOLDS.CONSECUTIVE_NEGATIVE) {
            return null;
        }
        return this.createAlert({
            userId,
            alertType: Mentals_healths_alert_entity_1.AlertType.CONSISTENT_STRUGGLE,
            severity: Mentals_healths_alert_entity_1.AlertSeverity.WARNING,
            message: `${consecutiveNegative} phiên học liên tiếp với trạng thái tiêu cực`,
            metadata: {
                consecutive_count: consecutiveNegative,
                threshold: this.THRESHOLDS.CONSECUTIVE_NEGATIVE,
                affected_sessions: last10Sessions
                    .slice(0, consecutiveNegative)
                    .map((s) => s.id),
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Thay đổi cách tiếp cận',
                    description: 'Bài này quá khó. Hãy thử học từ nguồn khác hoặc chia nhỏ hơn',
                },
                {
                    priority: 'medium',
                    action: 'Học theo nhóm',
                    description: 'Tìm study buddy hoặc tham gia nhóm học để được hỗ trợ',
                },
            ],
            riskScore: Math.min(consecutiveNegative * 15, 100),
        });
    }
    async detectAvoidancePattern(userId) {
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                startedAt: (0, typeorm_2.MoreThan)(last30Days),
            },
            order: { startedAt: 'DESC' },
        });
        if (sessions.length === 0) {
            return null;
        }
        const abandonedCount = sessions.filter((s) => s.status === emotion_session_entity_1.SessionStatus.ABANDONED).length;
        const abandonedRate = abandonedCount / sessions.length;
        const lastSession = sessions[0];
        const daysSinceLastSession = Math.floor((Date.now() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24));
        const highAbandonRate = abandonedRate >= this.THRESHOLDS.ABANDONED_RATE;
        const longAbsence = daysSinceLastSession >= this.THRESHOLDS.LOW_ENGAGEMENT_DAYS;
        if (!highAbandonRate && !longAbsence) {
            return null;
        }
        const severity = longAbsence && daysSinceLastSession >= 14
            ? Mentals_healths_alert_entity_1.AlertSeverity.CRITICAL
            : Mentals_healths_alert_entity_1.AlertSeverity.WARNING;
        return this.createAlert({
            userId,
            alertType: Mentals_healths_alert_entity_1.AlertType.AVOIDANCE_PATTERN,
            severity,
            message: longAbsence
                ? `Không học ${daysSinceLastSession} ngày, có thể đang né tránh`
                : `Tỷ lệ bỏ dở cao (${Math.round(abandonedRate * 100)}%)`,
            metadata: {
                abandoned_rate: Math.round(abandonedRate * 100) / 100,
                abandoned_count: abandonedCount,
                total_sessions: sessions.length,
                days_since_last: daysSinceLastSession,
            },
            recommendations: [
                {
                    priority: 'high',
                    action: 'Tìm hiểu nguyên nhân',
                    description: 'Bạn đang tránh học vì lý do gì? Quá khó? Mất hứng thú?',
                },
                {
                    priority: 'high',
                    action: 'Đặt lại mục tiêu nhỏ',
                    description: 'Bắt đầu với các bài dễ hơn để lấy lại động lực',
                },
                {
                    priority: 'medium',
                    action: 'Accountability partner',
                    description: 'Tìm ai đó cùng học để duy trì động lực',
                },
            ],
            riskScore: longAbsence
                ? Math.min(daysSinceLastSession * 5, 100)
                : Math.min(abandonedRate * 100, 100),
        });
    }
    async runPatternAnalysis(userId) {
        this.logger.log(`Running pattern analysis for user ${userId}`);
        const detections = await Promise.all([
            this.detectBurnoutRisk(userId),
            this.detectDecliningMentalHealth(userId),
            this.detectConsistentStruggle(userId),
            this.detectAvoidancePattern(userId),
        ]);
        const alerts = detections.filter((alert) => alert !== null);
        if (alerts.length > 0) {
            this.logger.warn(`Detected ${alerts.length} pattern alerts for user ${userId}`);
        }
        return alerts;
    }
    async createAlert(params) {
        const alert = this.alertRepo.create({
            userId: params.userId,
            sessionId: params.sessionId || null,
            alertType: params.alertType,
            severity: params.severity,
            status: Mentals_healths_alert_entity_1.AlertStatus.ACTIVE,
            message: params.message,
            detailedAnalysis: null,
            metadata: params.metadata,
            recommendations: params.recommendations,
            riskScore: Math.round(params.riskScore),
            detectedAt: new Date(),
            notified: false,
        });
        return this.alertRepo.save(alert);
    }
    async getUserActiveAlerts(userId) {
        return this.alertRepo.find({
            where: {
                userId,
                status: Mentals_healths_alert_entity_1.AlertStatus.ACTIVE,
            },
            order: {
                severity: 'DESC',
                detectedAt: 'DESC',
            },
        });
    }
    async acknowledgeAlert(alertId) {
        const alert = await this.alertRepo.findOne({ where: { id: alertId } });
        alert.status = Mentals_healths_alert_entity_1.AlertStatus.ACKNOWLEDGED;
        alert.acknowledgedAt = new Date();
        return this.alertRepo.save(alert);
    }
    async resolveAlert(alertId) {
        const alert = await this.alertRepo.findOne({ where: { id: alertId } });
        alert.status = Mentals_healths_alert_entity_1.AlertStatus.RESOLVED;
        alert.resolvedAt = new Date();
        return this.alertRepo.save(alert);
    }
    async dismissAlert(alertId) {
        const alert = await this.alertRepo.findOne({ where: { id: alertId } });
        alert.status = Mentals_healths_alert_entity_1.AlertStatus.DISMISSED;
        return this.alertRepo.save(alert);
    }
};
exports.AlertDetectionService = AlertDetectionService;
exports.AlertDetectionService = AlertDetectionService = AlertDetectionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(Mentals_healths_alert_entity_1.MentalHealthAlert, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __param(2, (0, typeorm_1.InjectRepository)(emotion_snapshot_entity_1.EmotionSnapshot, 'emotionDB')),
    __param(3, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AlertDetectionService);
//# sourceMappingURL=Alert_detection.service.js.map