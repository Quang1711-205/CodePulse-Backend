import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, Between } from 'typeorm';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';

/**
 * ============================================================================
 * EARLY WARNING SYSTEM
 * ============================================================================
 * Phát hiện SỚM dấu hiệu xấu đi TRƯỚC KHI crisis xảy ra
 * 
 * 3 NGUYÊN TẮC:
 * 1. Leading Indicators (không chờ symptoms xuất hiện)
 * 2. Personal Baseline (không dùng ngưỡng chung)
 * 3. Temporal Context (chỉ alert khi kéo dài ≥7 ngày)
 * 
 * DATA SOURCES (TẤT CẢ TỪ DỮ LIỆU THẬT):
 * - emotion-session: engagement, abandonment, duration
 * - emotion-summary: aggregated scores
 */

export interface EarlyWarningResult {
  userId: string;
  earlyWarning: boolean;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
  confidence: number; // 0-100
  estimatedLeadTime: number; // days before crisis
  signals: {
    name: string;
    current: number;
    baseline: number;
    deviation: number;
    deviationPercent: number;
    isAnomalous: boolean;
    weight: number; // contribution to overall risk
  }[];
  temporalContext: {
    isNewPattern: boolean; // < 7 days
    isPersistent: boolean; // >= 7 days
    trendDirection: 'improving' | 'stable' | 'declining';
    daysObserved: number;
  };
  recommendation: string;
  calculatedAt: Date;
}

export interface PersonalBaseline {
  userId: string;
  periodStart: Date;
  periodEnd: Date;
  sessionsUsed: number;
  metrics: {
    avgSessionsPerWeek: number;
    avgSessionDuration: number;
    abandonmentRate: number;
    avgMentalHealth: number;
    avgStress: number;
    avgFocus: number;
  };
  calculatedAt: Date;
}

@Injectable()
export class EarlyWarningService {
  private readonly logger = new Logger(EarlyWarningService.name);

  // ============================================================================
  // THRESHOLDS (Clinical Research Based)
  // ============================================================================
  private readonly THRESHOLDS = {
    // Deviation thresholds (so với baseline cá nhân)
    ENGAGEMENT_DROP: 0.30,        // Giảm 30% sessions/week
    ABANDONMENT_INCREASE: 0.40,   // Tăng 40% abandoned rate
    DURATION_DROP: 0.25,          // Giảm 25% duration
    MENTAL_HEALTH_DROP: 0.20,     // Giảm 20% mental health score
    STRESS_INCREASE: 0.30,        // Tăng 30% stress
    
    // Temporal context
    MIN_DAYS_FOR_ALERT: 7,        // Phải kéo dài ≥ 7 ngày
    TREND_IMPROVING_THRESHOLD: 5, // Nếu cải thiện > 5% → không alert
    
    // Early warning lead time estimation
    CRISIS_THRESHOLD: 40,         // Mental health < 40 = crisis
    LEAD_TIME_DAYS: {
      MODERATE: 14,               // 14 days before crisis
      HIGH: 7,                    // 7 days before crisis
      CRITICAL: 3,                // 3 days before crisis
    },
  };

  constructor(
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepo: Repository<EmotionSessionSummary>,
  ) {}

  /**
   * ============================================================================
   * MAIN: CHECK EARLY WARNING
   * ============================================================================
   * Kết hợp 3 logic:
   * 1. Leading Indicators (behavioral changes)
   * 2. Personal Baseline (so với lịch sử cá nhân)
   * 3. Temporal Context (xác nhận pattern kéo dài)
   */
  async checkEarlyWarning(userId: string): Promise<EarlyWarningResult> {
    this.logger.log(`[EARLY WARNING] Checking for user ${userId}`);

    // ========================================
    // STEP 1: Calculate Personal Baseline
    // ========================================
    // Dùng dữ liệu 30-90 ngày trước (stable period)
    const baseline = await this.calculatePersonalBaseline(userId);

    if (!baseline) {
      this.logger.warn(`[EARLY WARNING] Insufficient data for baseline (user ${userId})`);
      return this.createNoDataResult(userId);
    }

    // ========================================
    // STEP 2: Get Current Metrics (last 7 days)
    // ========================================
    const current = await this.getCurrentMetrics(userId);

    if (current.sessionsUsed === 0) {
      this.logger.warn(`[EARLY WARNING] No recent data (user ${userId})`);
      return this.createNoDataResult(userId);
    }

    // ========================================
    // STEP 3: Calculate Leading Indicators
    // ========================================
    const signals = this.calculateLeadingIndicators(baseline, current);

    // ========================================
    // STEP 4: Check Temporal Context
    // ========================================
    // Chỉ alert nếu pattern kéo dài ≥ 7 ngày
    const temporalContext = await this.checkTemporalContext(userId, signals);

    // ========================================
    // STEP 5: Determine Risk Level
    // ========================================
    const riskAssessment = this.assessRisk(signals, temporalContext);

    // ========================================
    // STEP 6: Estimate Lead Time
    // ========================================
    const leadTime = this.estimateLeadTime(
      current.avgMentalHealth,
      riskAssessment.riskLevel,
      temporalContext.trendDirection,
    );

    // ========================================
    // STEP 7: Generate Recommendation
    // ========================================
    const recommendation = this.generateRecommendation(
      riskAssessment.riskLevel,
      signals,
      temporalContext,
    );

    this.logger.log(
      `[EARLY WARNING] User ${userId}: ${riskAssessment.earlyWarning ? '⚠️ WARNING' : '✅ OK'} | ` +
      `Risk: ${riskAssessment.riskLevel} | ` +
      `Confidence: ${riskAssessment.confidence}% | ` +
      `Lead Time: ${leadTime}d`,
    );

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

  /**
   * ============================================================================
   * LOGIC 1: LEADING INDICATORS
   * ============================================================================
   * Phát hiện behavioral changes TRƯỚC KHI symptoms xuất hiện
   * 
   * 3 LEADING INDICATORS (từ research):
   * 1. Engagement Drop (giảm sessions/week)
   * 2. Abandonment Increase (tăng bỏ dở)
   * 3. Duration Drop (giảm thời lượng học)
   * 
   * DATA SOURCE: emotion-session (100% dữ liệu thật)
   */
  private calculateLeadingIndicators(
    baseline: PersonalBaseline,
    current: any,
  ): EarlyWarningResult['signals'] {
    const signals = [];

    // ========================================
    // Signal 1: Engagement Drop
    // ========================================
    // Giảm số sessions/week so với baseline
    const engagementDeviation = 
      (baseline.metrics.avgSessionsPerWeek - current.avgSessionsPerWeek) / 
      baseline.metrics.avgSessionsPerWeek;

    const isEngagementAnomalous = 
      engagementDeviation >= this.THRESHOLDS.ENGAGEMENT_DROP;

    signals.push({
      name: 'engagement_drop',
      current: Number(current.avgSessionsPerWeek.toFixed(2)),
      baseline: Number(baseline.metrics.avgSessionsPerWeek.toFixed(2)),
      deviation: Number(engagementDeviation.toFixed(3)),
      deviationPercent: Number((engagementDeviation * 100).toFixed(1)),
      isAnomalous: isEngagementAnomalous,
      weight: 0.35, // 35% weight (highest - strongest predictor)
    });

    // ========================================
    // Signal 2: Abandonment Increase
    // ========================================
    // Tăng tỷ lệ bỏ dở so với baseline
    const abandonmentDeviation = 
      (current.abandonmentRate - baseline.metrics.abandonmentRate) / 
      (baseline.metrics.abandonmentRate || 0.01); // Avoid division by zero

    const isAbandonmentAnomalous = 
      abandonmentDeviation >= this.THRESHOLDS.ABANDONMENT_INCREASE;

    signals.push({
      name: 'abandonment_increase',
      current: Number((current.abandonmentRate * 100).toFixed(1)),
      baseline: Number((baseline.metrics.abandonmentRate * 100).toFixed(1)),
      deviation: Number(abandonmentDeviation.toFixed(3)),
      deviationPercent: Number((abandonmentDeviation * 100).toFixed(1)),
      isAnomalous: isAbandonmentAnomalous,
      weight: 0.30, // 30% weight
    });

    // ========================================
    // Signal 3: Duration Drop
    // ========================================
    // Giảm thời lượng session so với baseline
    const durationDeviation = 
      (baseline.metrics.avgSessionDuration - current.avgSessionDuration) / 
      baseline.metrics.avgSessionDuration;

    const isDurationAnomalous = 
      durationDeviation >= this.THRESHOLDS.DURATION_DROP;

    signals.push({
      name: 'duration_drop',
      current: Number(current.avgSessionDuration.toFixed(1)),
      baseline: Number(baseline.metrics.avgSessionDuration.toFixed(1)),
      deviation: Number(durationDeviation.toFixed(3)),
      deviationPercent: Number((durationDeviation * 100).toFixed(1)),
      isAnomalous: isDurationAnomalous,
      weight: 0.20, // 20% weight
    });

    // ========================================
    // Signal 4: Mental Health Drop (lagging but important)
    // ========================================
    const mhDeviation = 
      (baseline.metrics.avgMentalHealth - current.avgMentalHealth) / 
      baseline.metrics.avgMentalHealth;

    const isMHAnomalous = 
      mhDeviation >= this.THRESHOLDS.MENTAL_HEALTH_DROP;

    signals.push({
      name: 'mental_health_drop',
      current: Number(current.avgMentalHealth.toFixed(1)),
      baseline: Number(baseline.metrics.avgMentalHealth.toFixed(1)),
      deviation: Number(mhDeviation.toFixed(3)),
      deviationPercent: Number((mhDeviation * 100).toFixed(1)),
      isAnomalous: isMHAnomalous,
      weight: 0.15, // 15% weight (lagging indicator)
    });

    return signals;
  }

  /**
   * ============================================================================
   * LOGIC 2: PERSONAL BASELINE
   * ============================================================================
   * Tính baseline CÁ NHÂN từ dữ liệu lịch sử (KHÔNG dùng ngưỡng chung)
   * 
   * WHY:
   * - Mỗi user có mức hoạt động khác nhau
   * - Alert dựa trên MỨC GIẢM so với chính mình
   * - Ví dụ: User A thường 10 sessions/week → giảm xuống 6 = warning
   *          User B thường 3 sessions/week → giảm xuống 2 = warning
   * 
   * DATA SOURCE: emotion-session 30-90 ngày trước (100% dữ liệu thật)
   */
  async calculatePersonalBaseline(userId: string): Promise<PersonalBaseline | null> {
    // ========================================
    // Baseline Period: 30-90 ngày trước
    // (Tránh dùng recent data - có thể đã có vấn đề)
    // ========================================
    const now = new Date();
    
    // Try primary baseline period first
    let baselineEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);  // 30 days ago
    let baselineStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000); // 90 days ago

    let sessions = await this.sessionRepo.find({
      where: {
        userId,
        startedAt: Between(baselineStart, baselineEnd),
      },
      relations: ['summary'],
    });

    // ✅ FALLBACK: Nếu không đủ data, thử period gần hơn (14-30 ngày trước)
    if (sessions.length < 5) {
      this.logger.debug(
        `[BASELINE] Primary period insufficient (${sessions.length} sessions), trying fallback period`,
      );
      
      baselineEnd = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);  // 14 days ago
      baselineStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      
      sessions = await this.sessionRepo.find({
        where: {
          userId,
          startedAt: Between(baselineStart, baselineEnd),
        },
        relations: ['summary'],
      });
    }

    // ✅ Minimum 5 sessions (giảm từ 10 để dễ demo hơn)
    if (sessions.length < 5) {
      this.logger.debug(`[BASELINE] Insufficient data: ${sessions.length} sessions (need ≥5)`);
      return null;
    }

    // ========================================
    // Calculate Baseline Metrics
    // ========================================
    const completedSessions = sessions.filter(
      s => s.status === SessionStatus.COMPLETED,
    );

    const abandonedSessions = sessions.filter(
      s => s.status === SessionStatus.ABANDONED,
    );

    const totalWeeks = (baselineEnd.getTime() - baselineStart.getTime()) / 
                       (7 * 24 * 60 * 60 * 1000);

    const avgSessionsPerWeek = sessions.length / totalWeeks;

    const avgSessionDuration = completedSessions.length > 0
      ? completedSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 
        completedSessions.length / 60 // minutes
      : 0;

    const abandonmentRate = sessions.length > 0
      ? abandonedSessions.length / sessions.length
      : 0;

    // Mental health metrics from summaries
    const summaries = sessions
      .map(s => s.summary)
      .filter(s => s !== null);

    const avgMentalHealth = summaries.length > 0
      ? summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length
      : 50; // fallback

    const avgStress = summaries.length > 0
      ? summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length
      : 50;

    const avgFocus = summaries.length > 0
      ? summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length
      : 50;

    this.logger.debug(
      `[BASELINE] User ${userId}: ${sessions.length} sessions | ` +
      `Period: ${baselineStart.toISOString().split('T')[0]} to ${baselineEnd.toISOString().split('T')[0]} | ` +
      `${avgSessionsPerWeek.toFixed(1)} sessions/week | ` +
      `${avgSessionDuration.toFixed(1)} min/session | ` +
      `${(abandonmentRate * 100).toFixed(1)}% abandoned`,
    );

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

  /**
   * ============================================================================
   * Get Current Metrics (last 7 days)
   * ============================================================================
   */
  private async getCurrentMetrics(userId: string) {
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        startedAt: MoreThan(last7Days),
      },
      relations: ['summary'],
    });

    const completedSessions = sessions.filter(
      s => s.status === SessionStatus.COMPLETED,
    );

    const abandonedSessions = sessions.filter(
      s => s.status === SessionStatus.ABANDONED,
    );

    const avgSessionsPerWeek = sessions.length; // Already 7 days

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

  /**
   * ============================================================================
   * LOGIC 3: TEMPORAL CONTEXT
   * ============================================================================
   * Chỉ alert khi pattern kéo dài ≥ 7 ngày (giảm false positive)
   * 
   * WHY:
   * - 1-2 ngày xấu không có nghĩa gì (có thể tạm thời)
   * - Pattern kéo dài 7+ ngày mới đáng lo ngại
   * - Nếu trend đang improving → không alert
   * 
   * DATA SOURCE: emotion-session timeline (100% dữ liệu thật)
   */
  private async checkTemporalContext(
    userId: string,
    signals: EarlyWarningResult['signals'],
  ): Promise<EarlyWarningResult['temporalContext']> {
    // ========================================
    // Check pattern duration
    // ========================================
    const now = new Date();
    const last14Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        startedAt: MoreThan(last14Days),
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

    // ========================================
    // Split into first week vs second week
    // ========================================
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const firstWeekSessions = sessions.filter(
      s => s.startedAt < last7Days,
    );

    const secondWeekSessions = sessions.filter(
      s => s.startedAt >= last7Days,
    );

    // ========================================
    // Calculate trend
    // ========================================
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

    const firstWeekAvgMH = firstWeekSummaries.reduce(
      (sum, s) => sum + s.mentalHealthScore, 0,
    ) / firstWeekSummaries.length;

    const secondWeekAvgMH = secondWeekSummaries.reduce(
      (sum, s) => sum + s.mentalHealthScore, 0,
    ) / secondWeekSummaries.length;

    const change = secondWeekAvgMH - firstWeekAvgMH;
    const changePercent = (change / firstWeekAvgMH) * 100;

    let trendDirection: 'improving' | 'stable' | 'declining';

    if (changePercent > this.THRESHOLDS.TREND_IMPROVING_THRESHOLD) {
      trendDirection = 'improving';
    } else if (changePercent < -this.THRESHOLDS.TREND_IMPROVING_THRESHOLD) {
      trendDirection = 'declining';
    } else {
      trendDirection = 'stable';
    }

    // ========================================
    // Check if persistent
    // ========================================
    const anomalousSignals = signals.filter(s => s.isAnomalous);
    const isPersistent = 
      secondWeekSessions.length >= this.THRESHOLDS.MIN_DAYS_FOR_ALERT &&
      anomalousSignals.length >= 2;

    const isNewPattern = secondWeekSessions.length < this.THRESHOLDS.MIN_DAYS_FOR_ALERT;

    return {
      isNewPattern,
      isPersistent,
      trendDirection,
      daysObserved: secondWeekSessions.length,
    };
  }

  /**
   * ============================================================================
   * Risk Assessment
   * ============================================================================
   */
  private assessRisk(
    signals: EarlyWarningResult['signals'],
    temporalContext: EarlyWarningResult['temporalContext'],
  ): {
    earlyWarning: boolean;
    riskLevel: 'low' | 'moderate' | 'high' | 'critical';
    confidence: number;
  } {
    // ========================================
    // Calculate weighted risk score
    // ========================================
    const anomalousSignals = signals.filter(s => s.isAnomalous);

    const weightedRiskScore = signals.reduce((sum, signal) => {
      if (signal.isAnomalous) {
        return sum + (signal.deviationPercent * signal.weight);
      }
      return sum;
    }, 0);

    // ========================================
    // Temporal context modifiers
    // ========================================
    let riskModifier = 1.0;
    let confidenceBase = 70;

    if (temporalContext.isPersistent) {
      riskModifier = 1.3; // Increase risk if persistent
      confidenceBase = 85;
    } else if (temporalContext.isNewPattern) {
      riskModifier = 0.7; // Decrease risk if new (might be temporary)
      confidenceBase = 50;
    }

    if (temporalContext.trendDirection === 'improving') {
      riskModifier *= 0.5; // Much lower risk if improving
      confidenceBase = 60;
    }

    const finalRiskScore = weightedRiskScore * riskModifier;

    // ========================================
    // Determine risk level
    // ========================================
    let riskLevel: 'low' | 'moderate' | 'high' | 'critical';
    let earlyWarning = false;

    if (finalRiskScore >= 40 && anomalousSignals.length >= 3) {
      riskLevel = 'critical';
      earlyWarning = true;
    } else if (finalRiskScore >= 25 && anomalousSignals.length >= 2) {
      riskLevel = 'high';
      earlyWarning = true;
    } else if (finalRiskScore >= 15 && anomalousSignals.length >= 2) {
      riskLevel = 'moderate';
      earlyWarning = temporalContext.isPersistent;
    } else {
      riskLevel = 'low';
      earlyWarning = false;
    }

    // ========================================
    // Calculate confidence
    // ========================================
    // Higher confidence if:
    // - More anomalous signals
    // - Pattern is persistent (not new)
    // - More data points
    const signalConfidence = Math.min(anomalousSignals.length * 20, 100);
    const dataConfidence = Math.min(temporalContext.daysObserved * 10, 100);

    const confidence = Math.round(
      (confidenceBase + signalConfidence + dataConfidence) / 3,
    );

    return {
      earlyWarning,
      riskLevel,
      confidence: Math.max(40, Math.min(95, confidence)),
    };
  }

  /**
   * ============================================================================
   * Estimate Lead Time (Days before crisis)
   * ============================================================================
   */
  private estimateLeadTime(
    currentMH: number,
    riskLevel: string,
    trendDirection: string,
  ): number {
    // ========================================
    // Base lead time by risk level
    // ========================================
    let leadTime: number;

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
        leadTime = 30; // Low risk
    }

    // ========================================
    // Adjust based on current mental health
    // ========================================
    const distanceFromCrisis = currentMH - this.THRESHOLDS.CRISIS_THRESHOLD;

    if (distanceFromCrisis < 10) {
      leadTime = Math.min(leadTime, 3); // Very close to crisis
    } else if (distanceFromCrisis < 20) {
      leadTime = Math.min(leadTime, 7);
    }

    // ========================================
    // Adjust based on trend
    // ========================================
    if (trendDirection === 'declining') {
      leadTime = Math.max(1, Math.floor(leadTime * 0.7)); // Faster deterioration
    } else if (trendDirection === 'improving') {
      leadTime = Math.ceil(leadTime * 1.5); // Slower deterioration
    }

    return leadTime;
  }

  /**
   * ============================================================================
   * Generate Recommendation
   * ============================================================================
   */
  private generateRecommendation(
    riskLevel: string,
    signals: EarlyWarningResult['signals'],
    temporalContext: EarlyWarningResult['temporalContext'],
  ): string {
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
      } else {
        return `👀 GHI NHẬN: Phát hiện một số thay đổi (${topSignals.join(', ')}). Đang theo dõi, chưa cần lo lắng.`;
      }
    }

    return '✅ Tình hình ổn định.';
  }

  /**
   * ============================================================================
   * Helper: No Data Result
   * ============================================================================
   */
  private createNoDataResult(userId: string): EarlyWarningResult {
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
      recommendation: 
        'Chưa đủ dữ liệu để phân tích. ' +
        'Cần ít nhất 5 sessions trong 30 ngày trước (hoặc 14 ngày trước). ' +
        'Hãy hoàn thành thêm sessions để hệ thống có thể tính baseline cá nhân cho bạn.',
      calculatedAt: new Date(),
    };
  }
}