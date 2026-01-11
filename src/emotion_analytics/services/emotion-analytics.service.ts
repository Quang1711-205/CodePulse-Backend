// src/modules/emotion-analytics/services/emotion-analytics.service.ts
/**
 * MAIN ORCHESTRATOR SERVICE
 * Điều phối toàn bộ luồng: Start session -> Ingest snapshots -> End & Summarize
 */
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { EmotionSessionService } from './emotion-session.service';
import { EmotionSnapshotService } from './emotion-snapshot.service';
import { EmotionSummaryService } from './emotion-summary.service';
import { EmotionAiService, KeystrokeData } from './emotion-ai.service';
import { SessionStatus } from '../entities/emotion-session.entity';

export interface StartSessionInput {
  userId: string;
  exerciseId: string;
  deviceType?: string;
  browser?: string;
}

export interface IngestKeystrokeInput {
  sessionId: string;
  keystroke: KeystrokeData;
}

export interface SessionWithSummary {
  session: any;
  summary: any;
  snapshots?: any[];
}

@Injectable()
export class EmotionAnalyticsService {
  private readonly logger = new Logger(EmotionAnalyticsService.name);

  constructor(
    private readonly sessionService: EmotionSessionService,
    private readonly snapshotService: EmotionSnapshotService,
    private readonly summaryService: EmotionSummaryService,
    private readonly aiService: EmotionAiService,
  ) {}

  /**
   * ========================================
   * 1. START SESSION (Khi user bấm "Bắt đầu")
   * ========================================
   */
  async startSession(input: StartSessionInput) {
    this.logger.log(
      `🚀 Starting emotion tracking session for user ${input.userId}`,
    );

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
    } catch (error) {
      this.logger.error(`Failed to start session: ${error.message}`);
      throw error;
    }
  }

  /**
   * ========================================
   * 2. INGEST SNAPSHOT (Khi AI trả về result)
   * ========================================
   * Frontend → Backend → AI Service → Backend lưu snapshot
   */
  async ingestSnapshot(sessionId: string, aiResult: any, bufferSize?: number) {
    this.logger.debug(
      `💾 Ingesting snapshot for session ${sessionId}: ${aiResult.emotion} (${(aiResult.confidence * 100).toFixed(1)}%)`,
    );

    try {
      // Verify session is active
      const session = await this.sessionService.getSession(sessionId);

      if (session.status !== SessionStatus.ACTIVE) {
        throw new BadRequestException(
          `Session ${sessionId} is not active (status: ${session.status})`,
        );
      }

      // Save snapshot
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
    } catch (error) {
      this.logger.error(`Failed to ingest snapshot: ${error.message}`);
      throw error;
    }
  }

  /**
   * ========================================
   * 3. PROCESS KEYSTROKE & AUTO INGEST
   * ========================================
   * Alternative flow: BE nhận keystroke, call AI, tự động lưu
   */
    async processKeystroke(input: IngestKeystrokeInput) {
    const { sessionId, keystroke } = input;

    try {
        // Verify session
        const session = await this.sessionService.getSession(sessionId);
        if (session.status !== SessionStatus.ACTIVE) {
        throw new BadRequestException('Session is not active');
        }

        // ✅ THÊM: Wrap AI calls với try-catch riêng
        let addResult;
        let prediction;
        
        try {
        // Send to AI
        addResult = await this.aiService.addKeystroke(keystroke);
        
        // Try to get prediction
        if (addResult.ready) {
            prediction = await this.aiService.getRealtimePrediction();
        }
        } catch (aiError) {
        // ✅ AI service failed → log & return gracefully
        this.logger.error(
            `AI service error in session ${sessionId}: ${aiError.message}`,
        );
        
        return {
            success: true, // ✅ Vẫn trả success để FE không bị break
            hasNewPrediction: false,
            error: {
            code: 'AI_SERVICE_UNAVAILABLE',
            message: 'AI service temporarily unavailable. Keystroke recorded but not analyzed.',
            },
            aiHealthy: false,
        };
        }

        // ✅ AI success → process normally
        if (prediction) {
        // Auto-ingest snapshot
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
    } catch (error) {
        this.logger.error(`Process keystroke error: ${error.message}`);
        throw error;
    }
    }

  /**
   * ========================================
   * 4. END SESSION & SUMMARIZE
   * ========================================
   * Khi user submit/timeout
   */
  async endSessionAndSummarize(sessionId: string) {
    this.logger.log(`🏁 Ending session ${sessionId} and generating summary`);

    try {
      // ✅ FIX 1: Check session status trước (prevent double-end)
      const session = await this.sessionService.getSession(sessionId);
      
      if (session.status !== SessionStatus.ACTIVE) {
        this.logger.warn(
          `⚠️ Session ${sessionId} already ended (status: ${session.status})`
        );
        
        // Try to return existing summary
        const summary = await this.summaryService.getSummary(sessionId);
        
        if (summary) {
          return {
            success: true,
            message: 'Session already completed',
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
            summary: {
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
              peakMoments: summary.peakMoments,
              struggleMoments: summary.struggleMoments,
              suggestions: summary.suggestions,
              analysisQuality: summary.analysisQuality,
            },
          };
        }
        
        throw new BadRequestException(`Session already ${session.status.toLowerCase()}`);
      }

      // ✅ FIX 2: Check snapshots trước khi complete
      const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);
      
      if (snapshots.length === 0) {
        this.logger.warn(`⚠️ Session ${sessionId} has no snapshots`);
        
        // Mark as error instead of completed
        await this.sessionService.markSessionError(
          sessionId,
          'No emotion data captured - session too short'
        );
        
        throw new BadRequestException(
          'Cannot end session: No emotion snapshots recorded. Session was too short or emotion tracking failed.'
        );
      }

      // ✅ Now safe to complete
      const completedSession = await this.sessionService.completeSession(sessionId);

      // 2. Generate summary
      const summary = await this.summaryService.generateSummary(sessionId);

      this.logger.log(
        `✅ Session ${sessionId} completed with ${snapshots.length} snapshots`,
      );

      return {
        success: true,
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
          avgConfidence: Number(summary.avgConfidence),
          avgStability: Number(summary.avgStability),
          emotionChanges: summary.emotionChanges,
          emotionalVolatility: Number(summary.emotionalVolatility),
          peakMoments: summary.peakMoments,
          struggleMoments: summary.struggleMoments,
          suggestions: summary.suggestions,
          analysisQuality: summary.analysisQuality,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to end session: ${error.message}`);

      // Mark session as error (nếu chưa được mark)
      try {
        const session = await this.sessionService.getSession(sessionId);
        if (session.status === SessionStatus.ACTIVE) {
          await this.sessionService.markSessionError(sessionId, error.message);
        }
      } catch (e) {
        this.logger.error(`Failed to mark error: ${e.message}`);
      }

      throw error;
    }
  }

  /**
   * ========================================
   * 5. GET SESSION DETAIL (với summary)
   * ========================================
   */
  async getSessionDetail(sessionId: string): Promise<SessionWithSummary> {
    const session = await this.sessionService.getSession(sessionId);
    const summary = await this.summaryService.getSummary(sessionId);
    const snapshots = await this.snapshotService.getRecentSnapshots(
      sessionId,
      20,
    );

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

  /**
   * ========================================
   * 6. GET USER DASHBOARD STATS
   * ========================================
   */
  async getUserDashboardStats(
    userId: string,
    timeRange: 'week' | 'month' | 'all' = 'week',
  ) {
    const now = new Date();
    let startDate: Date;

    if (timeRange === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeRange === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else {
      startDate = new Date(0); // All time
    }

    const { sessions } = await this.sessionService.getUserSessions(userId, {
      status: SessionStatus.COMPLETED,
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

    // Tính stats tổng hợp
    const summaries = sessions
      .map((s) => s.summary)
      .filter((s) => s != null);

    const avgMentalHealth =
      summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      summaries.length;

    const avgFocus =
      summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;

    const avgStress =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

    // Emotion distribution tổng hợp
    const totalDistribution = summaries.reduce(
      (acc, s) => {
        acc.negative += s.emotionDistribution.negative;
        acc.neutral += s.emotionDistribution.neutral;
        acc.positive += s.emotionDistribution.positive;
        return acc;
      },
      { negative: 0, neutral: 0, positive: 0 },
    );

    const totalPercentage =
      totalDistribution.negative +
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

  /**
   * ========================================
   * 7. ABANDON SESSION (User rời đi)
   * ========================================
   */
  async abandonSession(sessionId: string) {
    this.logger.log(`⚠️ Abandoning session ${sessionId}`);

    try {
      await this.sessionService.abandonSession(sessionId);

      return {
        success: true,
        message: 'Session marked as abandoned',
      };
    } catch (error) {
      this.logger.error(`Failed to abandon session: ${error.message}`);
      throw error;
    }
  }

  /**
   * ========================================
   * 8. HEALTH CHECK
   * ========================================
   */
  async healthCheck() {
    const aiHealthy = await this.aiService.checkHealth();

    return {
      status: 'ok',
      ai_service: aiHealthy ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }


    async getSessionSnapshots(
       sessionId: string,
       options?: { limit?: number; offset?: number },
    ) {
        const session = await this.sessionService.getSession(sessionId);
        
        const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);
        
        // Pagination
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
            emoji: '😊', // Có thể map từ emotion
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

    /**
 * INGEST SNAPSHOT BATCH (để tối ưu performance)
 */
async ingestSnapshotBatch(sessionId: string, aiResults: any[]) {
  if (!aiResults || aiResults.length === 0) {
    throw new BadRequestException('No AI results provided');
  }

  this.logger.log(
    `💾 Batch ingesting ${aiResults.length} snapshots for session ${sessionId}`,
  );

  try {
    // Verify session is active
    const session = await this.sessionService.getSession(sessionId);

    if (session.status !== SessionStatus.ACTIVE) {
      throw new BadRequestException(
        `Session ${sessionId} is not active (status: ${session.status})`,
      );
    }

    // Batch create snapshots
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
  } catch (error) {
    this.logger.error(`Failed to ingest snapshot batch: ${error.message}`);
    throw error;
  }
}
}