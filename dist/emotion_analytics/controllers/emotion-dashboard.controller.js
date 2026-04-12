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
exports.EmotionDashboardController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emotion_session_service_1 = require("../services/emotion-session.service");
const emotion_summary_service_1 = require("../services/emotion-summary.service");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
let EmotionDashboardController = class EmotionDashboardController {
    constructor(sessionService, summaryService) {
        this.sessionService = sessionService;
        this.summaryService = summaryService;
    }
    async getUserSessions(userId, limit, offset, status) {
        return this.sessionService.getUserSessions(userId, {
            limit: limit || 20,
            offset: offset || 0,
            status,
        });
    }
    async getSessionSummary(sessionId) {
        const summary = await this.summaryService.getSummary(sessionId);
        if (!summary) {
            return {
                error: 'Summary not found',
                message: 'This session may not be completed yet',
            };
        }
        return {
            summary: {
                dominantEmotion: summary.dominantEmotion,
                emotionDistribution: summary.emotionDistribution,
                mentalHealthScore: summary.mentalHealthScore,
                focusScore: summary.focusScore,
                stressScore: summary.stressScore,
                flowTimeSeconds: summary.flowTimeSeconds,
                timeBreakdown: {
                    positive: summary.positiveTimeSeconds,
                    neutral: summary.neutralTimeSeconds,
                    negative: summary.negativeTimeSeconds,
                },
                qualityMetrics: {
                    avgConfidence: Number(summary.avgConfidence),
                    avgStability: Number(summary.avgStability),
                    reliabilityRate: Number(summary.reliabilityRate),
                },
                emotionChanges: summary.emotionChanges,
                emotionalVolatility: Number(summary.emotionalVolatility),
                peakMoments: summary.peakMoments,
                struggleMoments: summary.struggleMoments,
                suggestions: summary.suggestions,
                totalSnapshots: summary.totalSnapshots,
                analysisQuality: summary.analysisQuality,
            },
        };
    }
    async getUserWeeklyTrend(userId) {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionService.getCompletedSessionsInRange(userId, startDate, endDate);
        const dailyStats = sessions.reduce((acc, session) => {
            const date = session.startedAt.toISOString().split('T')[0];
            if (!acc[date]) {
                acc[date] = {
                    date,
                    sessionCount: 0,
                    totalDuration: 0,
                    avgMentalHealth: 0,
                    avgFocus: 0,
                    avgStress: 0,
                    summaries: [],
                };
            }
            acc[date].sessionCount++;
            acc[date].totalDuration += session.durationSeconds || 0;
            if (session.summary) {
                acc[date].summaries.push(session.summary);
            }
            return acc;
        }, {});
        Object.values(dailyStats).forEach((day) => {
            if (day.summaries.length > 0) {
                day.avgMentalHealth =
                    day.summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                        day.summaries.length;
                day.avgFocus =
                    day.summaries.reduce((sum, s) => sum + s.focusScore, 0) /
                        day.summaries.length;
                day.avgStress =
                    day.summaries.reduce((sum, s) => sum + s.stressScore, 0) /
                        day.summaries.length;
            }
            delete day.summaries;
        });
        return {
            startDate,
            endDate,
            dailyStats: Object.values(dailyStats),
        };
    }
    async getUserMonthlySummary(userId) {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionService.getCompletedSessionsInRange(userId, startDate, endDate);
        const summaries = sessions
            .map((s) => s.summary)
            .filter((s) => s != null);
        if (summaries.length === 0) {
            return {
                totalSessions: 0,
                message: 'No completed sessions in the last 30 days',
            };
        }
        return {
            totalSessions: sessions.length,
            totalDuration: sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0),
            avgMentalHealth: summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                summaries.length,
            avgFocus: summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length,
            avgStress: summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length,
            emotionDistribution: {
                negative: summaries.reduce((sum, s) => sum + s.emotionDistribution.negative, 0) /
                    summaries.length,
                neutral: summaries.reduce((sum, s) => sum + s.emotionDistribution.neutral, 0) /
                    summaries.length,
                positive: summaries.reduce((sum, s) => sum + s.emotionDistribution.positive, 0) /
                    summaries.length,
            },
            topExercises: this.getTopExercises(sessions),
        };
    }
    getTopExercises(sessions) {
        const exerciseMap = sessions.reduce((acc, session) => {
            const exerciseId = session.exerciseId;
            if (!acc[exerciseId]) {
                acc[exerciseId] = {
                    exerciseId,
                    count: 0,
                    totalDuration: 0,
                    avgMentalHealth: 0,
                    summaries: [],
                };
            }
            acc[exerciseId].count++;
            acc[exerciseId].totalDuration += session.durationSeconds || 0;
            if (session.summary) {
                acc[exerciseId].summaries.push(session.summary);
            }
            return acc;
        }, {});
        const exercises = Object.values(exerciseMap).map((ex) => {
            if (ex.summaries.length > 0) {
                ex.avgMentalHealth =
                    ex.summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                        ex.summaries.length;
            }
            delete ex.summaries;
            return ex;
        });
        return exercises.sort((a, b) => b.count - a.count).slice(0, 5);
    }
    async compareSessions(ids) {
        const sessionIds = ids.split(',').map((id) => id.trim());
        if (sessionIds.length < 2) {
            throw new common_1.BadRequestException('Need at least 2 session IDs to compare');
        }
        if (sessionIds.length > 5) {
            throw new common_1.BadRequestException('Cannot compare more than 5 sessions at once');
        }
        return this.summaryService.compareSessions(sessionIds);
    }
    async getWeeklyReport(userId) {
        return this.summaryService.generateWeeklyReport(userId);
    }
};
exports.EmotionDashboardController = EmotionDashboardController;
__decorate([
    (0, common_1.Get)('users/:userId/sessions'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách sessions của user' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('offset')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "getUserSessions", null);
__decorate([
    (0, common_1.Get)('sessions/:sessionId/summary'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy summary của session' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "getSessionSummary", null);
__decorate([
    (0, common_1.Get)('users/:userId/weekly-trend'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy xu hướng 7 ngày gần nhất' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "getUserWeeklyTrend", null);
__decorate([
    (0, common_1.Get)('users/:userId/monthly-summary'),
    (0, swagger_1.ApiOperation)({ summary: 'Tổng hợp theo tháng' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "getUserMonthlySummary", null);
__decorate([
    (0, common_1.Get)('sessions/compare'),
    (0, swagger_1.ApiOperation)({ summary: 'So sánh nhiều sessions' }),
    __param(0, (0, common_1.Query)('ids')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "compareSessions", null);
__decorate([
    (0, common_1.Get)('users/:userId/weekly-report'),
    (0, swagger_1.ApiOperation)({ summary: 'Báo cáo tuần tự động' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionDashboardController.prototype, "getWeeklyReport", null);
exports.EmotionDashboardController = EmotionDashboardController = __decorate([
    (0, swagger_1.ApiTags)('Emotion Dashboard'),
    (0, common_1.Controller)('emotion-dashboard'),
    __metadata("design:paramtypes", [emotion_session_service_1.EmotionSessionService,
        emotion_summary_service_1.EmotionSummaryService])
], EmotionDashboardController);
//# sourceMappingURL=emotion-dashboard.controller.js.map