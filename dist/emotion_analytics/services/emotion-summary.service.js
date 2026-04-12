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
var EmotionSummaryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionSummaryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_session_summary_entity_1 = require("../entities/emotion-session-summary.entity");
const emotion_snapshot_entity_1 = require("../entities/emotion-snapshot.entity");
const emotion_snapshot_service_1 = require("./emotion-snapshot.service");
const emotion_session_service_1 = require("./emotion-session.service");
let EmotionSummaryService = EmotionSummaryService_1 = class EmotionSummaryService {
    constructor(summaryRepository, snapshotService, sessionService) {
        this.summaryRepository = summaryRepository;
        this.snapshotService = snapshotService;
        this.sessionService = sessionService;
        this.logger = new common_1.Logger(EmotionSummaryService_1.name);
        this.FLOW_CONFIDENCE_THRESHOLD = 0.65;
        this.FLOW_STABILITY_THRESHOLD = 0.55;
        this.MENTAL_HEALTH = {
            EXCELLENT: 75,
            GOOD: 60,
            FAIR: 40,
            POOR: 25,
        };
        this.STRESS = {
            LOW: 40,
            MODERATE: 60,
            HIGH: 75,
        };
        this.FOCUS = {
            EXCELLENT: 70,
            GOOD: 55,
            FAIR: 40,
            POOR: 25,
        };
    }
    async generateSummary(sessionId) {
        this.logger.log(`Generating summary for session ${sessionId}`);
        const allSnapshots = await this.snapshotService.getSessionSnapshots(sessionId);
        const snapshots = allSnapshots.filter(s => s.isReliable === true);
        this.logger.debug(`Session ${sessionId}: ${allSnapshots.length} total snapshots, ${snapshots.length} reliable`);
        if (snapshots.length === 0) {
            throw new common_1.NotFoundException(`No snapshots found for session ${sessionId}`);
        }
        const emotionDistribution = this.calculateEmotionDistribution(snapshots);
        const dominantEmotion = this.getDominantEmotion(emotionDistribution);
        const healthScores = this.calculateHealthScoresFixed(snapshots, emotionDistribution);
        const timeAnalysis = this.calculateTimeAnalysisFixed(snapshots);
        const qualityMetrics = await this.snapshotService.calculateAverageMetrics(sessionId);
        const emotionChanges = await this.snapshotService.detectEmotionChanges(sessionId);
        const volatility = await this.snapshotService.calculateVolatility(sessionId);
        const peakMoments = await this.snapshotService.findPeakMoments(sessionId, 5);
        const struggleMoments = await this.snapshotService.findStruggleMoments(sessionId, 5);
        const suggestions = this.generateSuggestionsFixed(dominantEmotion, healthScores, emotionDistribution, volatility, qualityMetrics);
        const analysisQuality = this.determineAnalysisQuality(snapshots.length, qualityMetrics.reliabilityRate);
        const summary = this.summaryRepository.create({
            sessionId,
            dominantEmotion,
            emotionDistribution,
            mentalHealthScore: healthScores.mentalHealth,
            focusScore: healthScores.focus,
            stressScore: healthScores.stress,
            flowTimeSeconds: timeAnalysis.flowTime,
            positiveTimeSeconds: timeAnalysis.positiveTime,
            neutralTimeSeconds: timeAnalysis.neutralTime,
            negativeTimeSeconds: timeAnalysis.negativeTime,
            avgConfidence: qualityMetrics.avgConfidence,
            avgStability: qualityMetrics.avgStability,
            reliabilityRate: qualityMetrics.reliabilityRate,
            emotionChanges,
            emotionalVolatility: volatility,
            peakMoments,
            struggleMoments,
            suggestions,
            totalSnapshots: snapshots.length,
            analysisQuality,
        });
        const savedSummary = await this.summaryRepository.save(summary);
        this.logger.log(`✅ Summary generated: ${dominantEmotion} | MH=${healthScores.mentalHealth} | Stress=${healthScores.stress} | Focus=${healthScores.focus}`);
        return savedSummary;
    }
    calculateHealthScoresFixed(snapshots, distribution) {
        const emotionBalance = distribution.positive - distribution.negative;
        const avgConfidence = snapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / snapshots.length;
        const avgStability = snapshots.reduce((sum, s) => sum + Number(s.stability), 0) / snapshots.length;
        const qualityScore = (avgConfidence + avgStability) / 2;
        const emotionChanges = this.countEmotionChanges(snapshots);
        const maxChanges = snapshots.length * 0.3;
        const consistencyScore = Math.max(0, 1 - (emotionChanges / maxChanges));
        const mentalHealthRaw = (emotionBalance / 100 * 0.40) +
            (qualityScore * 0.35) +
            (consistencyScore * 0.25);
        const mentalHealth = this.applySigmoidScaling(mentalHealthRaw, -0.5, 1.0, 0, 100);
        const baseAttention = qualityScore * 100;
        const avgDwellTime = this.calculateAverageDwellTime(snapshots);
        const sustainedScore = Math.min(1, avgDwellTime / 30);
        const flowSnapshots = snapshots.filter(s => s.emotion === emotion_snapshot_entity_1.EmotionType.POSITIVE &&
            Number(s.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
            Number(s.stability) >= this.FLOW_STABILITY_THRESHOLD);
        const flowRatio = flowSnapshots.length / snapshots.length;
        const focus = Math.round(baseAttention * 0.50 +
            sustainedScore * 100 * 0.25 +
            flowRatio * 100 * 0.25);
        const negativeIntensity = distribution.negative / 100;
        const volatility = this.calculateVolatilityQuick(snapshots);
        const qualityDegradation = 1 - qualityScore;
        const maxNegativeStreak = this.findMaxNegativeStreak(snapshots);
        const streakPenalty = Math.min(1, maxNegativeStreak / (snapshots.length * 0.3));
        const stressRaw = negativeIntensity * 0.35 +
            volatility * 0.25 +
            qualityDegradation * 0.20 +
            streakPenalty * 0.20;
        const stress = Math.round(stressRaw * 100);
        return {
            mentalHealth: this.clamp(Math.round(mentalHealth), 0, 100),
            focus: this.clamp(focus, 0, 100),
            stress: this.clamp(stress, 0, 100),
        };
    }
    calculateTimeAnalysisFixed(snapshots) {
        if (snapshots.length === 0) {
            return { flowTime: 0, positiveTime: 0, neutralTime: 0, negativeTime: 0 };
        }
        const avgInterval = this.calculateAverageInterval(snapshots);
        this.logger.debug(`Average snapshot interval: ${avgInterval.toFixed(2)}s`);
        let flowTime = 0;
        let positiveTime = 0;
        let neutralTime = 0;
        let negativeTime = 0;
        for (let i = 0; i < snapshots.length; i++) {
            const snapshot = snapshots[i];
            let timeWeight = avgInterval;
            if (i === snapshots.length - 1 && snapshots.length > 1) {
                timeWeight = avgInterval;
            }
            switch (snapshot.emotion) {
                case emotion_snapshot_entity_1.EmotionType.POSITIVE:
                    positiveTime += timeWeight;
                    if (Number(snapshot.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
                        Number(snapshot.stability) >= this.FLOW_STABILITY_THRESHOLD) {
                        flowTime += timeWeight;
                    }
                    break;
                case emotion_snapshot_entity_1.EmotionType.NEUTRAL:
                    neutralTime += timeWeight;
                    break;
                case emotion_snapshot_entity_1.EmotionType.NEGATIVE:
                    negativeTime += timeWeight;
                    break;
            }
        }
        return {
            flowTime: Math.round(flowTime),
            positiveTime: Math.round(positiveTime),
            neutralTime: Math.round(neutralTime),
            negativeTime: Math.round(negativeTime),
        };
    }
    generateSuggestionsFixed(dominantEmotion, healthScores, distribution, volatility, qualityMetrics) {
        const suggestions = [];
        if (healthScores.stress >= this.STRESS.HIGH) {
            suggestions.push('⚠️ Mức stress rất cao - Hãy dừng lại và nghỉ ngơi ngay');
        }
        if (healthScores.mentalHealth < this.MENTAL_HEALTH.POOR) {
            suggestions.push('🆘 Sức khỏe tinh thần kém - Cân nhắc tìm kiếm hỗ trợ chuyên môn');
        }
        if (dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE && distribution.negative > 70) {
            suggestions.push('😔 Gặp khó khăn kéo dài - Hãy thử tiếp cận bài này theo cách khác');
        }
        if (healthScores.stress >= this.STRESS.MODERATE && healthScores.stress < this.STRESS.HIGH) {
            suggestions.push('😓 Stress tăng cao - Nghỉ giải lao 10-15 phút');
        }
        if (healthScores.focus < this.FOCUS.FAIR) {
            suggestions.push('🎯 Độ tập trung thấp - Loại bỏ yếu tố gây phân tâm');
        }
        if (volatility > 0.6) {
            suggestions.push('🎭 Cảm xúc không ổn định - Chia nhỏ bài tập thành các phần dễ hơn');
        }
        if (qualityMetrics.reliabilityRate < 0.5) {
            suggestions.push('📊 Độ tin cậy thấp - Có thể môi trường không phù hợp để học tập');
        }
        if (healthScores.mentalHealth >= this.MENTAL_HEALTH.EXCELLENT &&
            healthScores.stress <= this.STRESS.LOW &&
            healthScores.focus >= this.FOCUS.EXCELLENT) {
            suggestions.push('🌟 Xuất sắc! Bạn đang trong trạng thái học tập tối ưu');
        }
        else if (healthScores.mentalHealth >= this.MENTAL_HEALTH.GOOD &&
            dominantEmotion === emotion_snapshot_entity_1.EmotionType.POSITIVE) {
            suggestions.push('👍 Tốt lắm! Tiếp tục duy trì nhịp độ này');
        }
        if (suggestions.length === 0) {
            if (healthScores.mentalHealth >= this.MENTAL_HEALTH.FAIR) {
                suggestions.push('✅ Trạng thái ổn định - Tiếp tục như vậy');
            }
            else {
                suggestions.push('📚 Hãy điều chỉnh tốc độ học cho phù hợp với bản thân');
            }
        }
        return suggestions.slice(0, 5);
    }
    calculateEmotionDistribution(snapshots) {
        const total = snapshots.length;
        const counts = snapshots.reduce((acc, s) => {
            acc[s.emotion]++;
            return acc;
        }, { negative: 0, neutral: 0, positive: 0 });
        return {
            negative: parseFloat(((counts.negative / total) * 100).toFixed(2)),
            neutral: parseFloat(((counts.neutral / total) * 100).toFixed(2)),
            positive: parseFloat(((counts.positive / total) * 100).toFixed(2)),
        };
    }
    getDominantEmotion(distribution) {
        const entries = Object.entries(distribution);
        entries.sort((a, b) => b[1] - a[1]);
        return entries[0][0];
    }
    calculateAverageInterval(snapshots) {
        if (snapshots.length < 2) {
            return 4;
        }
        const intervals = [];
        for (let i = 1; i < snapshots.length; i++) {
            const interval = Number(snapshots[i].elapsedSeconds) -
                Number(snapshots[i - 1].elapsedSeconds);
            if (interval > 0 && interval < 60) {
                intervals.push(interval);
            }
        }
        if (intervals.length === 0) {
            return 4;
        }
        return intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
    }
    countEmotionChanges(snapshots) {
        let changes = 0;
        for (let i = 1; i < snapshots.length; i++) {
            if (snapshots[i].emotion !== snapshots[i - 1].emotion) {
                changes++;
            }
        }
        return changes;
    }
    calculateAverageDwellTime(snapshots) {
        let totalDwellTime = 0;
        let dwellCount = 0;
        let currentEmotion = snapshots[0]?.emotion;
        let dwellStart = 0;
        for (let i = 1; i < snapshots.length; i++) {
            if (snapshots[i].emotion !== currentEmotion) {
                const dwellTime = Number(snapshots[i].elapsedSeconds) - Number(snapshots[dwellStart].elapsedSeconds);
                totalDwellTime += dwellTime;
                dwellCount++;
                currentEmotion = snapshots[i].emotion;
                dwellStart = i;
            }
        }
        return dwellCount > 0 ? totalDwellTime / dwellCount : 30;
    }
    calculateVolatilityQuick(snapshots) {
        if (snapshots.length < 2)
            return 0;
        const changes = this.countEmotionChanges(snapshots);
        return Math.min(1, changes / (snapshots.length * 0.5));
    }
    findMaxNegativeStreak(snapshots) {
        let maxStreak = 0;
        let currentStreak = 0;
        for (const snapshot of snapshots) {
            if (snapshot.emotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            }
            else {
                currentStreak = 0;
            }
        }
        return maxStreak;
    }
    applySigmoidScaling(value, inMin, inMax, outMin, outMax) {
        const normalized = (value - inMin) / (inMax - inMin);
        const sigmoid = 1 / (1 + Math.exp(-6 * (normalized - 0.5)));
        return outMin + sigmoid * (outMax - outMin);
    }
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    determineAnalysisQuality(snapshotCount, reliabilityRate) {
        if (snapshotCount >= 20 && reliabilityRate >= 0.7) {
            return emotion_session_summary_entity_1.AnalysisQuality.EXCELLENT;
        }
        if (snapshotCount >= 10 && reliabilityRate >= 0.5) {
            return emotion_session_summary_entity_1.AnalysisQuality.GOOD;
        }
        if (snapshotCount >= 5 && reliabilityRate >= 0.3) {
            return emotion_session_summary_entity_1.AnalysisQuality.FAIR;
        }
        return emotion_session_summary_entity_1.AnalysisQuality.POOR;
    }
    async getSummary(sessionId) {
        return this.summaryRepository.findOne({
            where: { sessionId },
            relations: ['session'],
        });
    }
    async updateSummary(sessionId) {
        await this.summaryRepository.delete({ sessionId });
        return this.generateSummary(sessionId);
    }
    async deleteSummary(sessionId) {
        await this.summaryRepository.delete({ sessionId });
        this.logger.log(`Summary deleted for session ${sessionId}`);
    }
    async compareSessions(sessionIds) {
        this.logger.log(`Comparing ${sessionIds.length} sessions`);
        const sessionsData = await Promise.all(sessionIds.map(async (sessionId) => {
            try {
                const session = await this.sessionService.getSession(sessionId);
                const summary = await this.getSummary(sessionId);
                if (!summary) {
                    return null;
                }
                return {
                    sessionId: session.id,
                    exerciseId: session.exerciseId,
                    startedAt: session.startedAt,
                    durationSeconds: session.durationSeconds,
                    dominantEmotion: summary.dominantEmotion,
                    emotionDistribution: summary.emotionDistribution,
                    mentalHealthScore: summary.mentalHealthScore,
                    focusScore: summary.focusScore,
                    stressScore: summary.stressScore,
                    flowTimeSeconds: summary.flowTimeSeconds,
                    totalSnapshots: summary.totalSnapshots,
                    analysisQuality: summary.analysisQuality,
                };
            }
            catch (error) {
                this.logger.error(`Failed to load session ${sessionId}: ${error.message}`);
                return null;
            }
        }));
        const validSessions = sessionsData.filter((s) => s !== null);
        if (validSessions.length === 0) {
            throw new common_1.NotFoundException('No valid sessions found for comparison');
        }
        const avgMentalHealth = validSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            validSessions.length;
        const avgFocus = validSessions.reduce((sum, s) => sum + s.focusScore, 0) /
            validSessions.length;
        const avgStress = validSessions.reduce((sum, s) => sum + s.stressScore, 0) /
            validSessions.length;
        const bestSession = validSessions.reduce((best, current) => current.mentalHealthScore > best.mentalHealthScore ? current : best);
        const worstSession = validSessions.reduce((worst, current) => current.mentalHealthScore < worst.mentalHealthScore ? current : worst);
        return {
            totalSessions: validSessions.length,
            sessions: validSessions,
            comparison: {
                avgMentalHealth: Math.round(avgMentalHealth),
                avgFocus: Math.round(avgFocus),
                avgStress: Math.round(avgStress),
                bestSession: {
                    sessionId: bestSession.sessionId,
                    mentalHealthScore: bestSession.mentalHealthScore,
                },
                worstSession: {
                    sessionId: worstSession.sessionId,
                    mentalHealthScore: worstSession.mentalHealthScore,
                },
                improvement: bestSession.mentalHealthScore - worstSession.mentalHealthScore,
            },
        };
    }
    async generateWeeklyReport(userId) {
        this.logger.log(`Generating weekly report for user ${userId}`);
        const now = new Date();
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sessions = await this.sessionService.getCompletedSessionsInRange(userId, last7Days, now);
        if (sessions.length === 0) {
            return {
                userId,
                reportPeriod: {
                    startDate: last7Days.toISOString(),
                    endDate: now.toISOString(),
                },
                summary: {
                    totalSessions: 0,
                    message: 'Không có dữ liệu trong 7 ngày qua',
                },
                metrics: null,
                trends: null,
                insights: [],
                recommendations: [],
            };
        }
        const summaries = sessions
            .map((s) => s.summary)
            .filter((s) => s !== null);
        const totalSessions = sessions.length;
        const totalDuration = sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            summaries.length;
        const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const avgEmotionDistribution = summaries.reduce((acc, s) => {
            acc.negative += s.emotionDistribution.negative;
            acc.neutral += s.emotionDistribution.neutral;
            acc.positive += s.emotionDistribution.positive;
            return acc;
        }, { negative: 0, neutral: 0, positive: 0 });
        Object.keys(avgEmotionDistribution).forEach((key) => {
            avgEmotionDistribution[key] =
                avgEmotionDistribution[key] / summaries.length;
        });
        const totalFlowTime = summaries.reduce((sum, s) => sum + s.flowTimeSeconds, 0);
        const avgVolatility = summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
            summaries.length;
        const dailyBreakdown = this.aggregateDailyData(sessions);
        const previousWeekStart = new Date(last7Days.getTime() - 7 * 24 * 60 * 60 * 1000);
        const previousSessions = await this.sessionService.getCompletedSessionsInRange(userId, previousWeekStart, last7Days);
        const trends = this.calculateWeeklyTrends(summaries, previousSessions);
        const insights = this.generateWeeklyInsights({
            avgMentalHealth,
            avgFocus,
            avgStress,
            avgVolatility,
            totalSessions,
            emotionDistribution: avgEmotionDistribution,
            trends,
        });
        const recommendations = this.generateWeeklyRecommendations({
            avgMentalHealth,
            avgFocus,
            avgStress,
            trends,
            totalSessions,
        });
        return {
            userId,
            reportPeriod: {
                startDate: last7Days.toISOString(),
                endDate: now.toISOString(),
            },
            summary: {
                totalSessions,
                totalDurationMinutes: Math.round(totalDuration / 60),
                avgSessionDurationMinutes: Math.round(totalDuration / totalSessions / 60),
                totalFlowTimeMinutes: Math.round(totalFlowTime / 60),
            },
            metrics: {
                mentalHealth: {
                    current: Math.round(avgMentalHealth),
                    trend: trends.mentalHealthTrend,
                    interpretation: this.interpretTrend(trends.mentalHealthTrend),
                },
                focus: {
                    current: Math.round(avgFocus),
                    trend: trends.focusTrend,
                    interpretation: this.interpretTrend(trends.focusTrend),
                },
                stress: {
                    current: Math.round(avgStress),
                    trend: trends.stressTrend,
                    interpretation: this.interpretStressTrend(trends.stressTrend),
                },
                emotionalStability: {
                    volatility: Number(avgVolatility.toFixed(2)),
                    rating: avgVolatility < 0.3 ? 'stable' : avgVolatility < 0.6 ? 'moderate' : 'unstable',
                },
            },
            emotionDistribution: {
                negative: Number(avgEmotionDistribution.negative.toFixed(1)),
                neutral: Number(avgEmotionDistribution.neutral.toFixed(1)),
                positive: Number(avgEmotionDistribution.positive.toFixed(1)),
            },
            dailyBreakdown,
            trends,
            insights,
            recommendations,
            generatedAt: now.toISOString(),
        };
    }
    aggregateDailyData(sessions) {
        const dailyMap = sessions.reduce((acc, session) => {
            const date = session.startedAt.toISOString().split('T')[0];
            if (!acc[date]) {
                acc[date] = {
                    date,
                    sessions: [],
                };
            }
            acc[date].sessions.push(session);
            return acc;
        }, {});
        return Object.values(dailyMap).map((day) => {
            const daySummaries = day.sessions
                .map((s) => s.summary)
                .filter((s) => s !== null);
            if (daySummaries.length === 0) {
                return {
                    date: day.date,
                    sessionCount: day.sessions.length,
                    avgMentalHealth: 0,
                    avgFocus: 0,
                    avgStress: 0,
                };
            }
            return {
                date: day.date,
                sessionCount: day.sessions.length,
                avgMentalHealth: Math.round(daySummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
                    daySummaries.length),
                avgFocus: Math.round(daySummaries.reduce((sum, s) => sum + s.focusScore, 0) /
                    daySummaries.length),
                avgStress: Math.round(daySummaries.reduce((sum, s) => sum + s.stressScore, 0) /
                    daySummaries.length),
                dominantEmotion: this.getDominantEmotion(daySummaries),
            };
        });
    }
    calculateWeeklyTrends(currentSummaries, previousSessions) {
        if (previousSessions.length === 0) {
            return {
                mentalHealthTrend: 0,
                focusTrend: 0,
                stressTrend: 0,
                sessionCountChange: 0,
            };
        }
        const prevSummaries = previousSessions
            .map((s) => s.summary)
            .filter((s) => s !== null);
        const currentAvgMH = currentSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            currentSummaries.length;
        const prevAvgMH = prevSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            prevSummaries.length;
        const currentAvgFocus = currentSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
            currentSummaries.length;
        const prevAvgFocus = prevSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
            prevSummaries.length;
        const currentAvgStress = currentSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
            currentSummaries.length;
        const prevAvgStress = prevSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
            prevSummaries.length;
        return {
            mentalHealthTrend: Number((currentAvgMH - prevAvgMH).toFixed(1)),
            focusTrend: Number((currentAvgFocus - prevAvgFocus).toFixed(1)),
            stressTrend: Number((currentAvgStress - prevAvgStress).toFixed(1)),
            sessionCountChange: currentSummaries.length - prevSummaries.length,
        };
    }
    generateWeeklyInsights(params) {
        const insights = [];
        if (params.avgMentalHealth >= 70) {
            insights.push('🎉 Sức khỏe tinh thần tốt trong tuần này');
        }
        else if (params.avgMentalHealth < 40) {
            insights.push('⚠️ Sức khỏe tinh thần thấp - cần quan tâm');
        }
        if (params.trends.mentalHealthTrend > 10) {
            insights.push(`📈 Sức khỏe tinh thần cải thiện ${params.trends.mentalHealthTrend} điểm so với tuần trước`);
        }
        else if (params.trends.mentalHealthTrend < -10) {
            insights.push(`📉 Sức khỏe tinh thần giảm ${Math.abs(params.trends.mentalHealthTrend)} điểm so với tuần trước`);
        }
        if (params.avgStress > 60) {
            insights.push('😓 Mức stress cao - hãy nghỉ ngơi nhiều hơn');
        }
        if (params.avgFocus < 40) {
            insights.push('🎯 Độ tập trung thấp - xem lại môi trường học tập');
        }
        if (params.avgVolatility > 0.6) {
            insights.push('🎭 Cảm xúc dao động nhiều - cần ổn định');
        }
        if (params.totalSessions < 3) {
            insights.push('📚 Học ít trong tuần - cần tăng tần suất');
        }
        else if (params.totalSessions > 15) {
            insights.push('⏰ Học nhiều trong tuần - chú ý nghỉ ngơi');
        }
        if (params.emotionDistribution.positive > 60) {
            insights.push('😊 Phần lớn thời gian học với cảm xúc tích cực');
        }
        else if (params.emotionDistribution.negative > 40) {
            insights.push('😔 Nhiều thời gian gặp khó khăn - cần hỗ trợ');
        }
        return insights;
    }
    generateWeeklyRecommendations(params) {
        const recommendations = [];
        if (params.avgStress > 60) {
            recommendations.push('Giảm thời gian học xuống còn 3-4 giờ/ngày');
            recommendations.push('Thực hành kỹ thuật thư giãn 10 phút mỗi ngày');
        }
        if (params.avgFocus < 40) {
            recommendations.push('Áp dụng kỹ thuật Pomodoro (25 phút học + 5 phút nghỉ)');
            recommendations.push('Loại bỏ yếu tố gây phân tâm trong môi trường học tập');
        }
        if (params.trends.mentalHealthTrend < -10) {
            recommendations.push('Xem xét lại chiến lược học tập hiện tại');
            recommendations.push('Tìm kiếm hỗ trợ từ mentor hoặc bạn bè');
        }
        if (params.totalSessions < 3) {
            recommendations.push('Thiết lập lịch học cố định 4-5 sessions/tuần');
        }
        else if (params.totalSessions > 15) {
            recommendations.push('Giảm số lượng sessions để tránh kiệt sức');
        }
        if (recommendations.length === 0) {
            recommendations.push('Tiếp tục duy trì thói quen học tập tốt');
        }
        return recommendations;
    }
    interpretTrend(trend) {
        if (trend > 5)
            return 'improving';
        if (trend < -5)
            return 'declining';
        return 'stable';
    }
    interpretStressTrend(trend) {
        if (trend > 5)
            return 'increasing';
        if (trend < -5)
            return 'decreasing';
        return 'stable';
    }
};
exports.EmotionSummaryService = EmotionSummaryService;
exports.EmotionSummaryService = EmotionSummaryService = EmotionSummaryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        emotion_snapshot_service_1.EmotionSnapshotService,
        emotion_session_service_1.EmotionSessionService])
], EmotionSummaryService);
//# sourceMappingURL=emotion-summary.service.js.map