// src/modules/emotion-analytics/services/emotion-summary.service.ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  EmotionSessionSummary,
  AnalysisQuality,
} from '../entities/emotion-session-summary.entity';
import { EmotionType } from '../entities/emotion-snapshot.entity';
import { EmotionSnapshotService } from './emotion-snapshot.service';
import { EmotionSessionService } from './emotion-session.service';

@Injectable()
export class EmotionSummaryService {
  private readonly logger = new Logger(EmotionSummaryService.name);

  // Thresholds cho flow state
  private readonly FLOW_CONFIDENCE_THRESHOLD = 0.6;
  private readonly FLOW_STABILITY_THRESHOLD = 0.5;

  // Interval giữa các snapshot (seconds)
  // private readonly SNAPSHOT_INTERVAL = 4; // 3-5s average

  constructor(
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepository: Repository<EmotionSessionSummary>,
    private readonly snapshotService: EmotionSnapshotService,
    private readonly sessionService: EmotionSessionService,
  ) {}

  /**
   * TÍNH TOÁN VÀ TẠO SUMMARY từ toàn bộ snapshots
   * Được gọi khi session kết thúc
   */
  async generateSummary(sessionId: string): Promise<EmotionSessionSummary> {
    this.logger.log(`Generating summary for session ${sessionId}`);

    // Lấy toàn bộ snapshots
    const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);

    if (snapshots.length === 0) {
      throw new NotFoundException(
        `No snapshots found for session ${sessionId}`,
      );
    }

    // Tính toán các metrics
    const emotionDistribution = this.calculateEmotionDistribution(snapshots);
    const dominantEmotion = this.getDominantEmotion(emotionDistribution);

    const healthScores = this.calculateHealthScores(
      snapshots,
      emotionDistribution,
    );

    const timeAnalysis = this.calculateTimeAnalysis(snapshots);

    const qualityMetrics = await this.snapshotService.calculateAverageMetrics(
      sessionId,
    );

    const emotionChanges = await this.snapshotService.detectEmotionChanges(
      sessionId,
    );

    const volatility = await this.snapshotService.calculateVolatility(
      sessionId,
    );

    const peakMoments = await this.snapshotService.findPeakMoments(
      sessionId,
      5,
    );

    const struggleMoments = await this.snapshotService.findStruggleMoments(
      sessionId,
      5,
    );

    const suggestions = this.generateSuggestions(
      dominantEmotion,
      healthScores,
      emotionDistribution,
      volatility,
    );

    const analysisQuality = this.determineAnalysisQuality(
      snapshots.length,
      qualityMetrics.reliabilityRate,
    );

    // Tạo summary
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

    this.logger.log(
      `Summary generated for session ${sessionId}: ${dominantEmotion} (${snapshots.length} snapshots)`,
    );

    return savedSummary;
  }

  /**
   * Tính phân phối cảm xúc (%)
   */
  private calculateEmotionDistribution(snapshots: any[]): {
    negative: number;
    neutral: number;
    positive: number;
  } {
    const total = snapshots.length;

    const counts = snapshots.reduce(
      (acc, s) => {
        acc[s.emotion]++;
        return acc;
      },
      { negative: 0, neutral: 0, positive: 0 },
    );

    return {
      negative: parseFloat(((counts.negative / total) * 100).toFixed(2)),
      neutral: parseFloat(((counts.neutral / total) * 100).toFixed(2)),
      positive: parseFloat(((counts.positive / total) * 100).toFixed(2)),
    };
  }

  /**
   * Xác định emotion chiếm ưu thế
   */
  private getDominantEmotion(distribution: {
    negative: number;
    neutral: number;
    positive: number;
  }): EmotionType {
    const entries = Object.entries(distribution) as [EmotionType, number][];
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }

  /**
   * Tính health scores (0-100)
   */
  private calculateHealthScores(
    snapshots: any[],
    distribution: { negative: number; neutral: number; positive: number },
  ): {
    mentalHealth: number;
    focus: number;
    stress: number;
  } {
    // Mental Health = weighted average
    // positive = +1, neutral = 0, negative = -1
    const mentalHealthRaw =
      (distribution.positive - distribution.negative) / 100;
    const mentalHealth = Math.round((mentalHealthRaw + 1) * 50); // Map to 0-100

    // Focus = stability & confidence average
    const avgStability =
      snapshots.reduce((sum, s) => sum + Number(s.stability), 0) /
      snapshots.length;
    const avgConfidence =
      snapshots.reduce((sum, s) => sum + Number(s.confidence), 0) /
      snapshots.length;
    const focus = Math.round(((avgStability + avgConfidence) / 2) * 100);

    // Stress = inverse của positive + negative percentage
    const stressRaw = distribution.negative / 100;
    const stress = Math.round(stressRaw * 100);

    return {
      mentalHealth: Math.max(0, Math.min(100, mentalHealth)),
      focus: Math.max(0, Math.min(100, focus)),
      stress: Math.max(0, Math.min(100, stress)),
    };
  }
  
  private calculateAverageInterval(snapshots: any[]): number {
        if (snapshots.length < 2) {
            return 4; // Fallback default
        }

        const intervals: number[] = [];
        
        for (let i = 1; i < snapshots.length; i++) {
            const interval = 
            Number(snapshots[i].elapsedSeconds) - 
            Number(snapshots[i - 1].elapsedSeconds);
            
            if (interval > 0) {
            intervals.push(interval);
            }
        }

        if (intervals.length === 0) {
            return 4; // Fallback
        }

        const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
        
        return avgInterval;
    }

  /**
   * Tính time analysis (seconds spent in each emotion)
   */
  private calculateTimeAnalysis(snapshots: any[]): {
    flowTime: number;
    positiveTime: number;
    neutralTime: number;
    negativeTime: number;
  } {

    const avgInterval = this.calculateAverageInterval(snapshots);
  
    this.logger.debug(`Average snapshot interval: ${avgInterval.toFixed(2)}s`);

    let flowTime = 0;
    let positiveTime = 0;
    let neutralTime = 0;
    let negativeTime = 0;

    for (const snapshot of snapshots) {
      const timeWeight = avgInterval;

      // Count time by emotion
      if (snapshot.emotion === EmotionType.POSITIVE) {
        positiveTime += timeWeight;

        // Flow state = positive + high confidence & stability
        if (
          Number(snapshot.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
          Number(snapshot.stability) >= this.FLOW_STABILITY_THRESHOLD
        ) {
          flowTime += timeWeight;
        }
      } else if (snapshot.emotion === EmotionType.NEUTRAL) {
        neutralTime += timeWeight;
      } else {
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

  /**
   * Generate suggestions dựa trên patterns
   */
  private generateSuggestions(
    dominantEmotion: EmotionType,
    healthScores: { mentalHealth: number; focus: number; stress: number },
    distribution: { negative: number; neutral: number; positive: number },
    volatility: number,
  ): string[] {
    const suggestions: string[] = [];

    // Stress cao
    if (healthScores.stress > 60) {
      suggestions.push('Bạn có vẻ căng thẳng. Hãy nghỉ giải lao 5-10 phút.');
    }

    // Focus thấp
    if (healthScores.focus < 40) {
      suggestions.push(
        'Độ tập trung chưa cao. Thử tắt thông báo và tìm không gian yên tĩnh.',
      );
    }

    // Mental health thấp
    if (healthScores.mentalHealth < 40) {
      suggestions.push(
        'Tâm trạng chưa tốt. Có thể bạn cần nghỉ ngơi hoặc học vào thời điểm khác.',
      );
    }

    // Volatility cao
    if (volatility > 0.6) {
      suggestions.push(
        'Cảm xúc dao động nhiều. Hãy thử chia bài tập thành các phần nhỏ hơn.',
      );
    }

    // Dominant negative
    if (dominantEmotion === EmotionType.NEGATIVE) {
      suggestions.push(
        'Bài này khá khó với bạn. Đừng nản, hãy xem lại lý thuyết hoặc tìm kiếm hỗ trợ.',
      );
    }

    // Positive dominant
    if (dominantEmotion === EmotionType.POSITIVE && distribution.positive > 70) {
      suggestions.push(
        'Tuyệt vời! Bạn đang trong trạng thái học tập tốt. Tiếp tục phát huy!',
      );
    }

    // No issues - encourage
    if (suggestions.length === 0) {
      suggestions.push(
        'Bạn đã hoàn thành bài tập tốt. Hãy tiếp tục duy trì phong độ!',
      );
    }

    return suggestions;
  }

  /**
   * Đánh giá chất lượng phân tích
   */
  private determineAnalysisQuality(
    snapshotCount: number,
    reliabilityRate: number,
  ): AnalysisQuality {
    if (snapshotCount >= 20 && reliabilityRate >= 0.7) {
      return AnalysisQuality.EXCELLENT;
    }

    if (snapshotCount >= 10 && reliabilityRate >= 0.5) {
      return AnalysisQuality.GOOD;
    }

    if (snapshotCount >= 5 && reliabilityRate >= 0.3) {
      return AnalysisQuality.FAIR;
    }

    return AnalysisQuality.POOR;
  }

  /**
   * Lấy summary của session
   */
  async getSummary(sessionId: string): Promise<EmotionSessionSummary | null> {
    return this.summaryRepository.findOne({
      where: { sessionId },
      relations: ['session'],
    });
  }

  /**
   * Cập nhật summary (nếu cần tính lại)
   */
  async updateSummary(sessionId: string): Promise<EmotionSessionSummary> {
    // Xóa summary cũ
    await this.summaryRepository.delete({ sessionId });

    // Generate lại
    return this.generateSummary(sessionId);
  }

  /**
   * Xóa summary
   */
  async deleteSummary(sessionId: string): Promise<void> {
    await this.summaryRepository.delete({ sessionId });
    this.logger.log(`Summary deleted for session ${sessionId}`);
  }


  /**
 * So sánh nhiều sessions
 */
async compareSessions(sessionIds: string[]): Promise<any> {
  this.logger.log(`Comparing ${sessionIds.length} sessions`);

  const sessionsData = await Promise.all(
    sessionIds.map(async (sessionId) => {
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
      } catch (error) {
        this.logger.error(`Failed to load session ${sessionId}: ${error.message}`);
        return null;
      }
    }),
  );

  // Filter out null values
  const validSessions = sessionsData.filter((s) => s !== null);

  if (validSessions.length === 0) {
    throw new NotFoundException('No valid sessions found for comparison');
  }

  // Calculate comparison metrics
  const avgMentalHealth =
    validSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
    validSessions.length;

  const avgFocus =
    validSessions.reduce((sum, s) => sum + s.focusScore, 0) /
    validSessions.length;

  const avgStress =
    validSessions.reduce((sum, s) => sum + s.stressScore, 0) /
    validSessions.length;

  // Find best & worst session
  const bestSession = validSessions.reduce((best, current) =>
    current.mentalHealthScore > best.mentalHealthScore ? current : best,
  );

  const worstSession = validSessions.reduce((worst, current) =>
    current.mentalHealthScore < worst.mentalHealthScore ? current : worst,
  );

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
      improvement:
        bestSession.mentalHealthScore - worstSession.mentalHealthScore,
    },
  };
}
}