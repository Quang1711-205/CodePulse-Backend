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
        this.FLOW_CONFIDENCE_THRESHOLD = 0.6;
        this.FLOW_STABILITY_THRESHOLD = 0.5;
    }
    async generateSummary(sessionId) {
        this.logger.log(`Generating summary for session ${sessionId}`);
        const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);
        if (snapshots.length === 0) {
            throw new common_1.NotFoundException(`No snapshots found for session ${sessionId}`);
        }
        const emotionDistribution = this.calculateEmotionDistribution(snapshots);
        const dominantEmotion = this.getDominantEmotion(emotionDistribution);
        const healthScores = this.calculateHealthScores(snapshots, emotionDistribution);
        const timeAnalysis = this.calculateTimeAnalysis(snapshots);
        const qualityMetrics = await this.snapshotService.calculateAverageMetrics(sessionId);
        const emotionChanges = await this.snapshotService.detectEmotionChanges(sessionId);
        const volatility = await this.snapshotService.calculateVolatility(sessionId);
        const peakMoments = await this.snapshotService.findPeakMoments(sessionId, 5);
        const struggleMoments = await this.snapshotService.findStruggleMoments(sessionId, 5);
        const suggestions = this.generateSuggestions(dominantEmotion, healthScores, emotionDistribution, volatility);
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
        this.logger.log(`Summary generated for session ${sessionId}: ${dominantEmotion} (${snapshots.length} snapshots)`);
        return savedSummary;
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
    calculateHealthScores(snapshots, distribution) {
        const mentalHealthRaw = (distribution.positive - distribution.negative) / 100;
        const mentalHealth = Math.round((mentalHealthRaw + 1) * 50);
        const avgStability = snapshots.reduce((sum, s) => sum + Number(s.stability), 0) /
            snapshots.length;
        const avgConfidence = snapshots.reduce((sum, s) => sum + Number(s.confidence), 0) /
            snapshots.length;
        const focus = Math.round(((avgStability + avgConfidence) / 2) * 100);
        const stressRaw = distribution.negative / 100;
        const stress = Math.round(stressRaw * 100);
        return {
            mentalHealth: Math.max(0, Math.min(100, mentalHealth)),
            focus: Math.max(0, Math.min(100, focus)),
            stress: Math.max(0, Math.min(100, stress)),
        };
    }
    calculateAverageInterval(snapshots) {
        if (snapshots.length < 2) {
            return 4;
        }
        const intervals = [];
        for (let i = 1; i < snapshots.length; i++) {
            const interval = Number(snapshots[i].elapsedSeconds) -
                Number(snapshots[i - 1].elapsedSeconds);
            if (interval > 0) {
                intervals.push(interval);
            }
        }
        if (intervals.length === 0) {
            return 4;
        }
        const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
        return avgInterval;
    }
    calculateTimeAnalysis(snapshots) {
        const avgInterval = this.calculateAverageInterval(snapshots);
        this.logger.debug(`Average snapshot interval: ${avgInterval.toFixed(2)}s`);
        let flowTime = 0;
        let positiveTime = 0;
        let neutralTime = 0;
        let negativeTime = 0;
        for (const snapshot of snapshots) {
            const timeWeight = avgInterval;
            if (snapshot.emotion === emotion_snapshot_entity_1.EmotionType.POSITIVE) {
                positiveTime += timeWeight;
                if (Number(snapshot.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
                    Number(snapshot.stability) >= this.FLOW_STABILITY_THRESHOLD) {
                    flowTime += timeWeight;
                }
            }
            else if (snapshot.emotion === emotion_snapshot_entity_1.EmotionType.NEUTRAL) {
                neutralTime += timeWeight;
            }
            else {
                negativeTime += timeWeight;
            }
        }
        return {
            flowTime: Math.round(flowTime),
            positiveTime: Math.round(positiveTime),
            neutralTime: Math.round(neutralTime),
            negativeTime: Math.round(negativeTime),
        };
    }
    generateSuggestions(dominantEmotion, healthScores, distribution, volatility) {
        const suggestions = [];
        if (healthScores.stress > 60) {
            suggestions.push('Bạn có vẻ căng thẳng. Hãy nghỉ giải lao 5-10 phút.');
        }
        if (healthScores.focus < 40) {
            suggestions.push('Độ tập trung chưa cao. Thử tắt thông báo và tìm không gian yên tĩnh.');
        }
        if (healthScores.mentalHealth < 40) {
            suggestions.push('Tâm trạng chưa tốt. Có thể bạn cần nghỉ ngơi hoặc học vào thời điểm khác.');
        }
        if (volatility > 0.6) {
            suggestions.push('Cảm xúc dao động nhiều. Hãy thử chia bài tập thành các phần nhỏ hơn.');
        }
        if (dominantEmotion === emotion_snapshot_entity_1.EmotionType.NEGATIVE) {
            suggestions.push('Bài này khá khó với bạn. Đừng nản, hãy xem lại lý thuyết hoặc tìm kiếm hỗ trợ.');
        }
        if (dominantEmotion === emotion_snapshot_entity_1.EmotionType.POSITIVE && distribution.positive > 70) {
            suggestions.push('Tuyệt vời! Bạn đang trong trạng thái học tập tốt. Tiếp tục phát huy!');
        }
        if (suggestions.length === 0) {
            suggestions.push('Bạn đã hoàn thành bài tập tốt. Hãy tiếp tục duy trì phong độ!');
        }
        return suggestions;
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