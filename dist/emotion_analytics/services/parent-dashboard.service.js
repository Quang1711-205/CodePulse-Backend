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
var ParentDashboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParentDashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const early_warning_service_1 = require("./early-warning.service");
const mental_health_dashboard_service_1 = require("./mental-health-dashboard.service");
const Risk_profile_service_1 = require("./Risk-profile.service");
const Mental_health_risk_profile_entity_1 = require("../entities/Mental-health-risk-profile.entity");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
let ParentDashboardService = ParentDashboardService_1 = class ParentDashboardService {
    constructor(profileRepo, sessionRepo, earlyWarningService, dashboardService, riskProfileService) {
        this.profileRepo = profileRepo;
        this.sessionRepo = sessionRepo;
        this.earlyWarningService = earlyWarningService;
        this.dashboardService = dashboardService;
        this.riskProfileService = riskProfileService;
        this.logger = new common_1.Logger(ParentDashboardService_1.name);
    }
    async getParentOverview(userId) {
        this.logger.log(`[PARENT OVERVIEW] Getting overview for user ${userId}`);
        const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
        const riskProfile = await this.profileRepo.findOne({ where: { userId } });
        let status;
        let statusIcon;
        let summary;
        if (!riskProfile || earlyWarning.confidence < 40) {
            status = 'STABLE';
            statusIcon = '😊';
            summary = 'Chưa đủ dữ liệu để đánh giá. Con đang trong giai đoạn làm quen với hệ thống.';
        }
        else if (earlyWarning.riskLevel === 'critical') {
            status = 'NEEDS_REST';
            statusIcon = '⚠️';
            summary = 'Con có dấu hiệu mệt mỏi và cần nghỉ ngơi. Hãy trao đổi với con để hiểu tình hình.';
        }
        else if (earlyWarning.riskLevel === 'high') {
            status = 'NEEDS_ATTENTION';
            statusIcon = '😐';
            summary = 'Con có vẻ gặp khó khăn trong học tập gần đây. Cần chú ý và hỗ trợ thêm.';
        }
        else if (earlyWarning.riskLevel === 'moderate' && earlyWarning.temporalContext.isPersistent) {
            status = 'NEEDS_ATTENTION';
            statusIcon = '😐';
            summary = 'Con đang gặp một số khó khăn nhỏ, nhưng vẫn đang cố gắng. Hãy động viên con thêm.';
        }
        else if (earlyWarning.temporalContext.trendDirection === 'improving') {
            status = 'STABLE';
            statusIcon = '😊';
            summary = 'Con đang học tập tiến bộ và cảm thấy tích cực hơn. Hãy tiếp tục động viên!';
        }
        else {
            status = 'STABLE';
            statusIcon = '😊';
            summary = 'Tình trạng học tập tuần này ổn định. Con đang tập trung tốt và có tinh thần tích cực.';
        }
        return {
            status,
            statusIcon,
            summary,
            lastUpdated: new Date(),
        };
    }
    async getParentTrends(userId, period) {
        this.logger.log(`[PARENT TRENDS] Getting ${period} trends for user ${userId}`);
        const days = period === 'week' ? 7 : 30;
        const now = new Date();
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionRepo.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
            },
            relations: ['summary'],
            order: { startedAt: 'ASC' },
        });
        const periodSessions = sessions.filter(s => s.startedAt >= startDate && s.startedAt <= now);
        const dailyData = [];
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
            const dateStr = date.toISOString().split('T')[0];
            const daySessions = periodSessions.filter(s => {
                const sessionDate = s.startedAt.toISOString().split('T')[0];
                return sessionDate === dateStr;
            });
            if (daySessions.length === 0) {
                continue;
            }
            const summaries = daySessions.map(s => s.summary).filter(s => s !== null);
            if (summaries.length === 0) {
                continue;
            }
            const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
            const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
            let status;
            let icon;
            let note;
            if (avgMentalHealth >= 60 && avgStress < 50) {
                status = 'good';
                icon = '😊';
            }
            else if (avgMentalHealth >= 40 && avgStress < 70) {
                status = 'okay';
                icon = '😐';
                note = 'Con hơi mệt';
            }
            else {
                status = 'needs_attention';
                icon = '😟';
                note = 'Con gặp khó khăn';
            }
            dailyData.push({
                date,
                status,
                icon,
                note,
            });
        }
        const recentSummaries = periodSessions
            .slice(-7)
            .map(s => s.summary)
            .filter(s => s !== null);
        let stressLevel = 'LOW';
        let focusTrend = 'STABLE';
        let resilience = 'GOOD';
        if (recentSummaries.length >= 3) {
            const avgStress = recentSummaries.reduce((sum, s) => sum + s.stressScore, 0) / recentSummaries.length;
            if (avgStress > 70) {
                stressLevel = 'HIGH';
            }
            else if (avgStress > 50) {
                stressLevel = 'MEDIUM';
            }
            const firstHalf = recentSummaries.slice(0, Math.floor(recentSummaries.length / 2));
            const secondHalf = recentSummaries.slice(Math.floor(recentSummaries.length / 2));
            const avgFocusFirst = firstHalf.reduce((sum, s) => sum + s.focusScore, 0) / firstHalf.length;
            const avgFocusSecond = secondHalf.reduce((sum, s) => sum + s.focusScore, 0) / secondHalf.length;
            const focusChange = avgFocusSecond - avgFocusFirst;
            if (focusChange > 10) {
                focusTrend = 'INCREASING';
            }
            else if (focusChange < -10) {
                focusTrend = 'DECREASING';
            }
            const negativeCount = recentSummaries.filter(s => s.dominantEmotion === 'negative').length;
            if (negativeCount >= 5) {
                resilience = 'NEEDS_SUPPORT';
            }
            else if (negativeCount >= 3) {
                resilience = 'OKAY';
            }
        }
        return {
            period,
            periodStart: startDate,
            periodEnd: now,
            dailyData,
            indicators: {
                stress: stressLevel,
                focus: focusTrend,
                resilience,
            },
        };
    }
    async getParentAlerts(userId) {
        this.logger.log(`[PARENT ALERTS] Getting alerts for user ${userId}`);
        const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
        const alerts = [];
        const shouldAlert = earlyWarning.temporalContext.isPersistent &&
            earlyWarning.riskLevel !== 'low' &&
            earlyWarning.temporalContext.trendDirection !== 'improving';
        if (!shouldAlert) {
            return [];
        }
        let level;
        let icon;
        let message;
        let pattern;
        let suggestion;
        if (earlyWarning.riskLevel === 'critical') {
            level = 'RED';
            icon = '🚨';
            message = 'Con có dấu hiệu mệt mỏi và căng thẳng cao trong nhiều buổi học gần đây.';
            pattern = `Kéo dài ${earlyWarning.temporalContext.daysObserved} ngày`;
            suggestion = 'Nên cho con nghỉ ngơi 1-2 ngày và trao đổi để hiểu con đang gặp khó khăn gì.';
        }
        else if (earlyWarning.riskLevel === 'high') {
            level = 'ORANGE';
            icon = '⚠️';
            message = 'Con gặp khó khăn kéo dài trong học tập và có vẻ ít tập trung hơn.';
            pattern = `Xuất hiện trong ${earlyWarning.temporalContext.daysObserved} buổi học gần đây`;
            suggestion = 'Hãy hỏi con xem bài nào đang khó và cần hỗ trợ thêm ở phần nào.';
        }
        else {
            level = 'YELLOW';
            icon = '⚡';
            message = 'Con có một số khó khăn nhỏ trong học tập gần đây.';
            pattern = `Theo dõi được ${earlyWarning.temporalContext.daysObserved} ngày`;
            suggestion = 'Động viên con và để ý xem tình hình có tiếp tục trong vài ngày tới không.';
        }
        alerts.push({
            level,
            icon,
            message,
            pattern,
            suggestion,
            detectedAt: new Date(),
        });
        return alerts;
    }
    async getParentSuggestions(userId) {
        this.logger.log(`[PARENT SUGGESTIONS] Getting suggestions for user ${userId}`);
        const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
        const suggestions = [];
        suggestions.push({
            category: 'TALK',
            icon: '💬',
            title: 'Trò chuyện với con',
            actions: [
                {
                    text: 'Hôm nay con học có vui không?',
                    example: 'Tạo không khí thoải mái, không chất vấn',
                },
                {
                    text: 'Phần nào con thấy khó nhất?',
                },
                {
                    text: 'Con cần bố/mẹ giúp gì không?',
                },
            ],
        });
        if (earlyWarning.riskLevel === 'high' || earlyWarning.riskLevel === 'critical') {
            suggestions.push({
                category: 'REST',
                icon: '⏸️',
                title: 'Cho con nghỉ ngơi',
                actions: [
                    {
                        text: 'Nghỉ học 1 ngày hoặc học bài nhẹ hơn',
                        example: 'Con cần thời gian để phục hồi',
                    },
                    {
                        text: 'Đi chơi, vận động ngoài trời',
                    },
                    {
                        text: 'Làm điều con thích (không liên quan học tập)',
                    },
                ],
            });
        }
        if (earlyWarning.riskLevel === 'moderate' || earlyWarning.temporalContext.trendDirection === 'improving') {
            suggestions.push({
                category: 'PRAISE',
                icon: '🎉',
                title: 'Khen ngợi và động viên',
                actions: [
                    {
                        text: 'Con đã cố gắng rất nhiều!',
                        example: 'Nhấn mạnh quá trình, không chỉ kết quả',
                    },
                    {
                        text: 'Bố/mẹ thấy con tiến bộ đấy',
                    },
                    {
                        text: 'Làm bài khó mà con vẫn hoàn thành, giỏi lắm!',
                    },
                ],
            });
        }
        if (earlyWarning.signals.some(s => s.name === 'engagement_drop' && s.isAnomalous)) {
            suggestions.push({
                category: 'SUPPORT',
                icon: '🤝',
                title: 'Hỗ trợ thêm',
                actions: [
                    {
                        text: 'Ngồi học cùng con (không giám sát)',
                        example: 'Tạo không khí học tập tích cực',
                    },
                    {
                        text: 'Tìm tài liệu dễ hiểu hơn cho con',
                    },
                    {
                        text: 'Cho con học nhóm với bạn',
                    },
                ],
            });
        }
        return suggestions;
    }
    async getWeeklyReport(userId) {
        this.logger.log(`[WEEKLY REPORT] Generating for user ${userId}`);
        const overview = await this.getParentOverview(userId);
        const trends = await this.getParentTrends(userId, 'week');
        const alerts = await this.getParentAlerts(userId);
        const suggestions = await this.getParentSuggestions(userId);
        const goodDays = trends.dailyData.filter(d => d.status === 'good').length;
        const okayDays = trends.dailyData.filter(d => d.status === 'okay').length;
        const difficultDays = trends.dailyData.filter(d => d.status === 'needs_attention').length;
        let weekSummary;
        if (goodDays >= 5) {
            weekSummary = 'Tuần này con học tập rất tốt! Tinh thần tích cực và tập trung.';
        }
        else if (goodDays >= 3) {
            weekSummary = 'Tuần này con học tập ổn định, có một số lúc hơi mệt nhưng nhìn chung tốt.';
        }
        else if (difficultDays >= 4) {
            weekSummary = 'Tuần này con gặp nhiều khó khăn. Cần dành thời gian trao đổi với con.';
        }
        else {
            weekSummary = 'Tuần này con có vẻ đang điều chỉnh nhịp độ học. Hãy tiếp tục theo dõi.';
        }
        return {
            period: {
                start: trends.periodStart,
                end: trends.periodEnd,
            },
            summary: {
                overall: overview.summary,
                weekSummary,
                totalDays: trends.dailyData.length,
                goodDays,
                okayDays,
                difficultDays,
            },
            highlights: [
                trends.indicators.focus === 'INCREASING' ? '✅ Khả năng tập trung đang cải thiện' : null,
                trends.indicators.stress === 'LOW' ? '✅ Mức độ căng thẳng thấp' : null,
                trends.indicators.stress === 'HIGH' ? '⚠️ Mức độ căng thẳng cao' : null,
                trends.indicators.resilience === 'GOOD' ? '✅ Con vượt qua khó khăn tốt' : null,
                trends.indicators.resilience === 'NEEDS_SUPPORT' ? '⚠️ Con cần hỗ trợ thêm' : null,
            ].filter(h => h !== null),
            activeAlerts: alerts,
            suggestions: suggestions.slice(0, 2),
            generatedAt: new Date(),
        };
    }
};
exports.ParentDashboardService = ParentDashboardService;
exports.ParentDashboardService = ParentDashboardService = ParentDashboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(Mental_health_risk_profile_entity_1.MentalHealthRiskProfile, 'emotionDB')),
    __param(1, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        early_warning_service_1.EarlyWarningService,
        mental_health_dashboard_service_1.MentalHealthDashboardService,
        Risk_profile_service_1.RiskProfileService])
], ParentDashboardService);
//# sourceMappingURL=parent-dashboard.service.js.map