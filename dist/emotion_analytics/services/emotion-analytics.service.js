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
var EmotionAnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionAnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const emotion_session_service_1 = require("./emotion-session.service");
const emotion_snapshot_service_1 = require("./emotion-snapshot.service");
const emotion_summary_service_1 = require("./emotion-summary.service");
const emotion_ai_service_1 = require("./emotion-ai.service");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const Alert_detection_service_1 = require("./Alert_detection.service");
const Risk_profile_service_1 = require("./Risk-profile.service");
const Intervention_service_1 = require("./Intervention.service");
let EmotionAnalyticsService = EmotionAnalyticsService_1 = class EmotionAnalyticsService {
    constructor(sessionService, snapshotService, summaryService, aiService, alertDetectionService, riskProfileService, interventionService) {
        this.sessionService = sessionService;
        this.snapshotService = snapshotService;
        this.summaryService = summaryService;
        this.aiService = aiService;
        this.alertDetectionService = alertDetectionService;
        this.riskProfileService = riskProfileService;
        this.interventionService = interventionService;
        this.logger = new common_1.Logger(EmotionAnalyticsService_1.name);
    }
    async startSession(input) {
        this.logger.log(`🚀 Starting emotion tracking session for user ${input.userId}`);
        try {
            const session = await this.sessionService.startSession(input);
            return {
                success: true,
                sessionId: session.id,
                message: 'Emotion tracking started',
                session: {
                    id: session.id,
                    userId: session.userId,
                    exerciseId: session.exerciseId,
                    status: session.status,
                    startedAt: session.startedAt,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to start session: ${error.message}`);
            throw error;
        }
    }
    async ingestSnapshot(sessionId, aiResult, bufferSize) {
        this.logger.debug(`💾 Ingesting snapshot for session ${sessionId}: ${aiResult.emotion} (${(aiResult.confidence * 100).toFixed(1)}%)`);
        try {
            const session = await this.sessionService.getSession(sessionId);
            if (session.status !== emotion_session_entity_1.SessionStatus.ACTIVE) {
                throw new common_1.BadRequestException(`Session ${sessionId} is not active (status: ${session.status})`);
            }
            const snapshot = await this.snapshotService.createSnapshot({
                sessionId,
                aiResult,
                bufferSize,
            });
            return {
                success: true,
                snapshot: {
                    id: snapshot.id,
                    emotion: snapshot.emotion,
                    emotionVi: snapshot.emotionVi,
                    confidence: snapshot.confidence,
                    stability: snapshot.stability,
                    isReliable: snapshot.isReliable,
                    timestamp: snapshot.timestamp,
                    elapsedSeconds: snapshot.elapsedSeconds,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to ingest snapshot: ${error.message}`);
            throw error;
        }
    }
    async processKeystroke(input) {
        const { sessionId, keystroke } = input;
        try {
            const session = await this.sessionService.getSession(sessionId);
            if (session.status !== emotion_session_entity_1.SessionStatus.ACTIVE) {
                throw new common_1.BadRequestException('Session is not active');
            }
            let addResult;
            let prediction;
            try {
                addResult = await this.aiService.addKeystroke(keystroke);
                if (addResult.ready) {
                    prediction = await this.aiService.getRealtimePrediction();
                }
            }
            catch (aiError) {
                this.logger.error(`AI service error in session ${sessionId}: ${aiError.message}`);
                return {
                    success: true,
                    hasNewPrediction: false,
                    error: {
                        code: 'AI_SERVICE_UNAVAILABLE',
                        message: 'AI service temporarily unavailable. Keystroke recorded but not analyzed.',
                    },
                    aiHealthy: false,
                };
            }
            if (prediction) {
                await this.ingestSnapshot(sessionId, prediction, addResult.buffer_size);
                return {
                    success: true,
                    hasNewPrediction: true,
                    prediction: {
                        emotion: prediction.emotion,
                        emotionVi: prediction.emotion_vi,
                        confidence: prediction.confidence,
                        emoji: prediction.emoji,
                    },
                    aiHealthy: true,
                };
            }
            return {
                success: true,
                hasNewPrediction: false,
                bufferStatus: {
                    size: addResult.buffer_size,
                    ready: addResult.ready,
                },
                aiHealthy: true,
            };
        }
        catch (error) {
            this.logger.error(`Process keystroke error: ${error.message}`);
            throw error;
        }
    }
    async endSessionAndSummarize(sessionId) {
        this.logger.log(`🏁 [SYNC MODE] Ending session ${sessionId} with full synchronization`);
        try {
            const session = await this.sessionService.getSession(sessionId);
            if (session.status !== emotion_session_entity_1.SessionStatus.ACTIVE) {
                this.logger.warn(`⚠️ Session ${sessionId} already ended (status: ${session.status})`);
                const summary = await this.summaryService.getSummary(sessionId);
                if (summary) {
                    return this.buildCompleteResponse(sessionId);
                }
                throw new common_1.BadRequestException(`Session already ${session.status.toLowerCase()}`);
            }
            const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);
            if (snapshots.length === 0) {
                this.logger.warn(`⚠️ Session ${sessionId} has no snapshots - creating minimal summary`);
                const completedSession = await this.sessionService.completeSession(sessionId);
                const minimalSummary = {
                    dominantEmotion: 'neutral',
                    emotionDistribution: { negative: 0, neutral: 100, positive: 0 },
                    mentalHealthScore: 50,
                    focusScore: 50,
                    stressScore: 50,
                    flowTimeSeconds: 0,
                    positiveTimeSeconds: 0,
                    neutralTimeSeconds: completedSession.durationSeconds || 0,
                    negativeTimeSeconds: 0,
                    avgConfidence: 0,
                    avgStability: 0,
                    emotionChanges: 0,
                    emotionalVolatility: 0,
                    peakMoments: [],
                    struggleMoments: [],
                    suggestions: ['Session quá ngắn - không đủ dữ liệu để phân tích.'],
                    analysisQuality: 'insufficient_data',
                };
                return {
                    success: true,
                    message: 'Session ended without emotion data',
                    session: {
                        id: completedSession.id,
                        userId: completedSession.userId,
                        exerciseId: completedSession.exerciseId,
                        status: completedSession.status,
                        startedAt: completedSession.startedAt,
                        endedAt: completedSession.endedAt,
                        durationSeconds: completedSession.durationSeconds,
                        totalSnapshots: 0,
                    },
                    summary: minimalSummary,
                    alerts: {
                        total: 0,
                        session: { count: 0, items: [] },
                        pattern: { count: 0, items: [] }
                    },
                    riskProfile: null,
                    interventions: { count: 0, items: [] },
                };
            }
            this.logger.log(`📝 Step 1/6: Completing session ${sessionId}`);
            const completedSession = await this.sessionService.completeSession(sessionId);
            this.logger.log(`📊 Step 2/6: Generating summary`);
            const summary = await this.summaryService.generateSummary(sessionId);
            this.logger.log(`🔍 Step 3/6: Running session alert detection`);
            const sessionAlerts = await this.alertDetectionService.analyzeSessionCompletion(sessionId);
            this.logger.log(`✅ Detected ${sessionAlerts.length} session alerts`);
            this.logger.log(`📈 Step 4/6: Calculating risk profile for user ${completedSession.userId}`);
            let riskProfile = null;
            try {
                riskProfile = await this.riskProfileService.calculateRiskProfile(completedSession.userId);
                this.logger.log(`✅ Risk profile calculated: ${riskProfile.overallRiskLevel} (${riskProfile.riskScore.toFixed(1)})`);
            }
            catch (error) {
                this.logger.error(`⚠️ Risk profile calculation failed: ${error.message}`);
                riskProfile = {
                    overallRiskLevel: 'unknown',
                    riskScore: 0,
                    interventionNeeded: false,
                    activeRecommendations: ['Không thể tính toán risk profile - dữ liệu không đủ'],
                };
            }
            this.logger.log(`🔍 Step 5/6: Running pattern analysis for user ${completedSession.userId}`);
            let patternAlerts = [];
            try {
                patternAlerts = await this.alertDetectionService.runPatternAnalysis(completedSession.userId);
                this.logger.log(`✅ Detected ${patternAlerts.length} pattern alerts`);
            }
            catch (error) {
                this.logger.error(`⚠️ Pattern analysis failed: ${error.message}`);
                patternAlerts = [];
            }
            this.logger.log(`💡 Step 6/6: Creating interventions for all critical alerts`);
            const allAlerts = [...sessionAlerts, ...patternAlerts];
            const criticalAlerts = allAlerts.filter((a) => a.severity === 'critical' || a.severity === 'warning');
            const interventions = [];
            for (const alert of criticalAlerts) {
                try {
                    const intervention = await this.interventionService.createInterventionFromAlert(alert);
                    interventions.push(intervention);
                }
                catch (error) {
                    this.logger.error(`⚠️ Failed to create intervention for alert ${alert.id}: ${error.message}`);
                }
            }
            this.logger.log(`✅ Created ${interventions.length} interventions`);
            this.logger.log(`✅ [SYNC COMPLETE] Session ${sessionId}:
         - Snapshots: ${snapshots.length}
         - Session Alerts: ${sessionAlerts.length}
         - Pattern Alerts: ${patternAlerts.length}
         - Total Alerts: ${allAlerts.length}
         - Interventions: ${interventions.length}
         - Risk Level: ${riskProfile.overallRiskLevel}
         - Risk Score: ${typeof riskProfile.riskScore === 'number' ? riskProfile.riskScore.toFixed(1) : 'N/A'}`);
            return {
                success: true,
                message: 'Session ended with full synchronization',
                session: {
                    id: completedSession.id,
                    userId: completedSession.userId,
                    exerciseId: completedSession.exerciseId,
                    status: completedSession.status,
                    startedAt: completedSession.startedAt,
                    endedAt: completedSession.endedAt,
                    durationSeconds: completedSession.durationSeconds,
                    totalSnapshots: completedSession.totalSnapshots,
                },
                summary: {
                    dominantEmotion: summary.dominantEmotion,
                    emotionDistribution: summary.emotionDistribution,
                    mentalHealthScore: summary.mentalHealthScore,
                    focusScore: summary.focusScore,
                    stressScore: summary.stressScore,
                    flowTimeSeconds: summary.flowTimeSeconds,
                    positiveTimeSeconds: summary.positiveTimeSeconds,
                    neutralTimeSeconds: summary.neutralTimeSeconds,
                    negativeTimeSeconds: summary.negativeTimeSeconds,
                    avgConfidence: Number(summary.avgConfidence),
                    avgStability: Number(summary.avgStability),
                    emotionChanges: summary.emotionChanges,
                    emotionalVolatility: Number(summary.emotionalVolatility),
                    peakMoments: summary.peakMoments,
                    struggleMoments: summary.struggleMoments,
                    suggestions: summary.suggestions,
                    analysisQuality: summary.analysisQuality,
                },
                alerts: {
                    total: allAlerts.length,
                    session: {
                        count: sessionAlerts.length,
                        critical: sessionAlerts.filter((a) => a.severity === 'critical').length,
                        warning: sessionAlerts.filter((a) => a.severity === 'warning').length,
                        items: sessionAlerts.map((a) => ({
                            id: a.id,
                            type: a.alertType,
                            severity: a.severity,
                            message: a.message,
                            riskScore: a.riskScore,
                            detectedAt: a.detectedAt,
                            recommendations: a.recommendations,
                        })),
                    },
                    pattern: {
                        count: patternAlerts.length,
                        critical: patternAlerts.filter((a) => a.severity === 'critical').length,
                        warning: patternAlerts.filter((a) => a.severity === 'warning').length,
                        items: patternAlerts.map((a) => ({
                            id: a.id,
                            type: a.alertType,
                            severity: a.severity,
                            message: a.message,
                            riskScore: a.riskScore,
                            detectedAt: a.detectedAt,
                            recommendations: a.recommendations,
                        })),
                    },
                },
                riskProfile: {
                    level: riskProfile.overallRiskLevel,
                    score: typeof riskProfile.riskScore === 'number'
                        ? Number(riskProfile.riskScore.toFixed(1))
                        : 0,
                    components: riskProfile.stressRisk ? {
                        stress: Number(riskProfile.stressRisk.toFixed(1)),
                        burnout: Number(riskProfile.burnoutRisk.toFixed(1)),
                        engagement: Number(riskProfile.engagementRisk.toFixed(1)),
                        stability: Number(riskProfile.stabilityRisk.toFixed(1)),
                    } : null,
                    trends: riskProfile.mentalHealthTrend7d !== undefined ? {
                        mentalHealth7d: Number(riskProfile.mentalHealthTrend7d.toFixed(1)),
                        mentalHealth30d: Number(riskProfile.mentalHealthTrend30d.toFixed(1)),
                        focus7d: Number(riskProfile.focusTrend7d.toFixed(1)),
                        stress7d: Number(riskProfile.stressTrend7d.toFixed(1)),
                    } : null,
                    interventionNeeded: riskProfile.interventionNeeded,
                    recommendations: riskProfile.activeRecommendations,
                },
                interventions: {
                    count: interventions.length,
                    items: interventions.map((i) => ({
                        id: i.id,
                        alertId: i.alertId,
                        type: i.interventionType,
                        message: i.message,
                        status: i.status,
                        createdAt: i.createdAt,
                    })),
                },
            };
        }
        catch (error) {
            this.logger.error(`❌ Failed to end session: ${error.message}`);
            try {
                const session = await this.sessionService.getSession(sessionId);
                if (session.status === emotion_session_entity_1.SessionStatus.ACTIVE) {
                    await this.sessionService.markSessionError(sessionId, error.message);
                }
            }
            catch (e) {
                this.logger.error(`Failed to mark error: ${e.message}`);
            }
            throw error;
        }
    }
    async buildCompleteResponse(sessionId) {
        const session = await this.sessionService.getSession(sessionId);
        const summary = await this.summaryService.getSummary(sessionId);
        const sessionAlerts = await this.alertDetectionService.getUserActiveAlerts(session.userId);
        const sessionSpecificAlerts = sessionAlerts.filter(a => a.sessionId === sessionId);
        const patternAlerts = sessionAlerts.filter(a => !a.sessionId);
        const riskProfile = await this.riskProfileService.getUserRiskProfile(session.userId);
        const interventions = await this.interventionService.getUserInterventions(session.userId, 10);
        return {
            success: true,
            message: 'Session data retrieved',
            session: {
                id: session.id,
                userId: session.userId,
                exerciseId: session.exerciseId,
                status: session.status,
                startedAt: session.startedAt,
                endedAt: session.endedAt,
                durationSeconds: session.durationSeconds,
                totalSnapshots: session.totalSnapshots,
            },
            summary: summary ? {
                dominantEmotion: summary.dominantEmotion,
                emotionDistribution: summary.emotionDistribution,
                mentalHealthScore: summary.mentalHealthScore,
                focusScore: summary.focusScore,
                stressScore: summary.stressScore,
                flowTimeSeconds: summary.flowTimeSeconds,
                avgConfidence: Number(summary.avgConfidence),
                avgStability: Number(summary.avgStability),
                emotionChanges: summary.emotionChanges,
                emotionalVolatility: Number(summary.emotionalVolatility),
                suggestions: summary.suggestions,
                analysisQuality: summary.analysisQuality,
            } : null,
            alerts: {
                total: sessionAlerts.length,
                session: {
                    count: sessionSpecificAlerts.length,
                    items: sessionSpecificAlerts.map(a => ({
                        id: a.id,
                        type: a.alertType,
                        severity: a.severity,
                        message: a.message,
                        riskScore: a.riskScore,
                    })),
                },
                pattern: {
                    count: patternAlerts.length,
                    items: patternAlerts.map(a => ({
                        id: a.id,
                        type: a.alertType,
                        severity: a.severity,
                        message: a.message,
                        riskScore: a.riskScore,
                    })),
                },
            },
            riskProfile: riskProfile ? {
                level: riskProfile.overallRiskLevel,
                score: Number(riskProfile.riskScore),
                interventionNeeded: riskProfile.interventionNeeded,
                recommendations: riskProfile.activeRecommendations,
            } : null,
            interventions: {
                count: interventions.length,
                items: interventions.map(i => ({
                    id: i.id,
                    type: i.interventionType,
                    message: i.message,
                    status: i.status,
                })),
            },
        };
    }
    async getSessionDetail(sessionId) {
        const session = await this.sessionService.getSession(sessionId);
        const summary = await this.summaryService.getSummary(sessionId);
        const snapshots = await this.snapshotService.getRecentSnapshots(sessionId, 20);
        return {
            session: {
                id: session.id,
                userId: session.userId,
                exerciseId: session.exerciseId,
                status: session.status,
                startedAt: session.startedAt,
                endedAt: session.endedAt,
                durationSeconds: session.durationSeconds,
                totalSnapshots: session.totalSnapshots,
            },
            summary: summary
                ? {
                    dominantEmotion: summary.dominantEmotion,
                    emotionDistribution: summary.emotionDistribution,
                    mentalHealthScore: summary.mentalHealthScore,
                    focusScore: summary.focusScore,
                    stressScore: summary.stressScore,
                    flowTimeSeconds: summary.flowTimeSeconds,
                    suggestions: summary.suggestions,
                    analysisQuality: summary.analysisQuality,
                }
                : null,
            snapshots: snapshots.map((s) => ({
                emotion: s.emotion,
                confidence: Number(s.confidence),
                stability: Number(s.stability),
                timestamp: s.timestamp,
                elapsedSeconds: Number(s.elapsedSeconds),
            })),
        };
    }
    async getUserDashboardStats(userId, timeRange = 'week') {
        const now = new Date();
        let startDate;
        if (timeRange === 'week') {
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }
        else if (timeRange === 'month') {
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
        else {
            startDate = new Date(0);
        }
        const { sessions } = await this.sessionService.getUserSessions(userId, {
            status: emotion_session_entity_1.SessionStatus.COMPLETED,
            startDate,
        });
        if (sessions.length === 0) {
            return {
                totalSessions: 0,
                avgMentalHealth: 0,
                avgFocus: 0,
                avgStress: 0,
                emotionDistribution: { negative: 0, neutral: 0, positive: 0 },
                recentSessions: [],
            };
        }
        const summaries = sessions.map((s) => s.summary).filter((s) => s != null);
        const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            summaries.length;
        const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
        const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
        const totalDistribution = summaries.reduce((acc, s) => {
            acc.negative += s.emotionDistribution.negative;
            acc.neutral += s.emotionDistribution.neutral;
            acc.positive += s.emotionDistribution.positive;
            return acc;
        }, { negative: 0, neutral: 0, positive: 0 });
        const totalPercentage = totalDistribution.negative +
            totalDistribution.neutral +
            totalDistribution.positive;
        const emotionDistribution = {
            negative: (totalDistribution.negative / totalPercentage) * 100,
            neutral: (totalDistribution.neutral / totalPercentage) * 100,
            positive: (totalDistribution.positive / totalPercentage) * 100,
        };
        return {
            totalSessions: sessions.length,
            avgMentalHealth: Math.round(avgMentalHealth),
            avgFocus: Math.round(avgFocus),
            avgStress: Math.round(avgStress),
            emotionDistribution: {
                negative: parseFloat(emotionDistribution.negative.toFixed(1)),
                neutral: parseFloat(emotionDistribution.neutral.toFixed(1)),
                positive: parseFloat(emotionDistribution.positive.toFixed(1)),
            },
            recentSessions: sessions.slice(0, 10).map((s) => ({
                id: s.id,
                exerciseId: s.exerciseId,
                startedAt: s.startedAt,
                durationSeconds: s.durationSeconds,
                dominantEmotion: s.summary?.dominantEmotion,
                mentalHealthScore: s.summary?.mentalHealthScore,
            })),
        };
    }
    async abandonSession(sessionId) {
        this.logger.log(`⚠️ Abandoning session ${sessionId}`);
        try {
            await this.sessionService.abandonSession(sessionId);
            return {
                success: true,
                message: 'Session marked as abandoned',
            };
        }
        catch (error) {
            this.logger.error(`Failed to abandon session: ${error.message}`);
            throw error;
        }
    }
    async healthCheck() {
        const aiHealthy = await this.aiService.checkHealth();
        return {
            status: 'ok',
            ai_service: aiHealthy ? 'connected' : 'disconnected',
            timestamp: new Date().toISOString(),
        };
    }
    async getSessionSnapshots(sessionId, options) {
        const session = await this.sessionService.getSession(sessionId);
        const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);
        const limit = options?.limit || 100;
        const offset = options?.offset || 0;
        const paginatedSnapshots = snapshots.slice(offset, offset + limit);
        return {
            sessionId,
            total: snapshots.length,
            limit,
            offset,
            snapshots: paginatedSnapshots.map((s) => ({
                id: s.id,
                emotion: s.emotion,
                emotionVi: s.emotionVi,
                confidence: Number(s.confidence),
                stability: Number(s.stability),
                strength: s.strength,
                isReliable: s.isReliable,
                probabilities: s.probabilities,
                timestamp: s.timestamp,
                elapsedSeconds: Number(s.elapsedSeconds),
            })),
        };
    }
    async ingestSnapshotBatch(sessionId, aiResults) {
        if (!aiResults || aiResults.length === 0) {
            throw new common_1.BadRequestException('No AI results provided');
        }
        this.logger.log(`💾 Batch ingesting ${aiResults.length} snapshots for session ${sessionId}`);
        try {
            const session = await this.sessionService.getSession(sessionId);
            if (session.status !== emotion_session_entity_1.SessionStatus.ACTIVE) {
                throw new common_1.BadRequestException(`Session ${sessionId} is not active (status: ${session.status})`);
            }
            const snapshots = await this.snapshotService.createSnapshotBatch({
                sessionId,
                aiResults,
            });
            return {
                success: true,
                count: snapshots.length,
                snapshots: snapshots.map((s) => ({
                    id: s.id,
                    emotion: s.emotion,
                    confidence: s.confidence,
                    timestamp: s.timestamp,
                })),
            };
        }
        catch (error) {
            this.logger.error(`Failed to ingest snapshot batch: ${error.message}`);
            throw error;
        }
    }
};
exports.EmotionAnalyticsService = EmotionAnalyticsService;
exports.EmotionAnalyticsService = EmotionAnalyticsService = EmotionAnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [emotion_session_service_1.EmotionSessionService,
        emotion_snapshot_service_1.EmotionSnapshotService,
        emotion_summary_service_1.EmotionSummaryService,
        emotion_ai_service_1.EmotionAiService,
        Alert_detection_service_1.AlertDetectionService,
        Risk_profile_service_1.RiskProfileService,
        Intervention_service_1.InterventionService])
], EmotionAnalyticsService);
//# sourceMappingURL=emotion-analytics.service.js.map