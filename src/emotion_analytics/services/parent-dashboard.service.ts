// src/mental-health/services/parent-dashboard.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EarlyWarningService } from './early-warning.service';
import { MentalHealthDashboardService } from './mental-health-dashboard.service';
import { RiskProfileService } from './Risk-profile.service';
import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';

/**
 * ============================================================================
 * PARENT DASHBOARD SERVICE
 * ============================================================================
 * Nguyên tắc: AI nói như người đồng hành, KHÔNG nói như bác sĩ
 * 
 * ❌ KHÔNG:
 * - Raw emotion data
 * - Technical metrics (%, số liệu chi tiết)
 * - Dự đoán tiêu cực ("nguy cơ trầm cảm")
 * 
 * ✅ CÓ:
 * - Trạng thái tổng quát (Ổn định / Cần chú ý / Nên nghỉ)
 * - Xu hướng đơn giản (biểu đồ icon/màu)
 * - Cảnh báo nhẹ nhàng (khi kéo dài)
 * - Hành động tích cực (gợi ý cụ thể)
 */

export interface ParentOverviewDto {
  status: 'STABLE' | 'NEEDS_ATTENTION' | 'NEEDS_REST';
  statusIcon: '😊' | '😐' | '⚠️';
  summary: string; // "Con học tập ổn định tuần này"
  lastUpdated: Date;
}

export interface ParentTrendsDto {
  period: 'week' | 'month';
  periodStart: Date;
  periodEnd: Date;
  dailyData: Array<{
    date: Date;
    status: 'good' | 'okay' | 'needs_attention';
    icon: '😊' | '😐' | '😟';
    note?: string; // "Con hơi mệt hôm này"
  }>;
  indicators: {
    stress: 'LOW' | 'MEDIUM' | 'HIGH';
    focus: 'INCREASING' | 'STABLE' | 'DECREASING';
    resilience: 'GOOD' | 'OKAY' | 'NEEDS_SUPPORT';
  };
}

export interface ParentAlertDto {
  level: 'YELLOW' | 'ORANGE' | 'RED';
  icon: '⚡' | '⚠️' | '🚨';
  message: string; // "Con có dấu hiệu căng thẳng nhẹ..."
  pattern: string; // "Kéo dài 5 buổi học gần đây"
  suggestion: string; // "Hỏi con xem phần nào đang khó"
  detectedAt: Date;
}

export interface ParentSuggestionDto {
  category: 'TALK' | 'REST' | 'PRAISE' | 'SUPPORT';
  icon: '💬' | '⏸️' | '🎉' | '🤝';
  title: string;
  actions: Array<{
    text: string; // "Hôm nay con học có vui không?"
    example?: string;
  }>;
}

@Injectable()
export class ParentDashboardService {
  private readonly logger = new Logger(ParentDashboardService.name);

  constructor(
    @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
    private readonly profileRepo: Repository<MentalHealthRiskProfile>,
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    private readonly earlyWarningService: EarlyWarningService,
    private readonly dashboardService: MentalHealthDashboardService,
    private readonly riskProfileService: RiskProfileService,
  ) {}

  /**
   * ============================================================================
   * 🟢 TẦNG 1: OVERVIEW - Trạng thái tổng quát
   * ============================================================================
   */
  async getParentOverview(userId: string): Promise<ParentOverviewDto> {
    this.logger.log(`[PARENT OVERVIEW] Getting overview for user ${userId}`);

    // Get early warning result
    const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
    const riskProfile = await this.profileRepo.findOne({ where: { userId } });

    // ========================================
    // Determine status
    // ========================================
    let status: ParentOverviewDto['status'];
    let statusIcon: ParentOverviewDto['statusIcon'];
    let summary: string;

    if (!riskProfile || earlyWarning.confidence < 40) {
      // Insufficient data
      status = 'STABLE';
      statusIcon = '😊';
      summary = 'Chưa đủ dữ liệu để đánh giá. Con đang trong giai đoạn làm quen với hệ thống.';
    } else if (earlyWarning.riskLevel === 'critical') {
      status = 'NEEDS_REST';
      statusIcon = '⚠️';
      summary = 'Con có dấu hiệu mệt mỏi và cần nghỉ ngơi. Hãy trao đổi với con để hiểu tình hình.';
    } else if (earlyWarning.riskLevel === 'high') {
      status = 'NEEDS_ATTENTION';
      statusIcon = '😐';
      summary = 'Con có vẻ gặp khó khăn trong học tập gần đây. Cần chú ý và hỗ trợ thêm.';
    } else if (earlyWarning.riskLevel === 'moderate' && earlyWarning.temporalContext.isPersistent) {
      status = 'NEEDS_ATTENTION';
      statusIcon = '😐';
      summary = 'Con đang gặp một số khó khăn nhỏ, nhưng vẫn đang cố gắng. Hãy động viên con thêm.';
    } else if (earlyWarning.temporalContext.trendDirection === 'improving') {
      status = 'STABLE';
      statusIcon = '😊';
      summary = 'Con đang học tập tiến bộ và cảm thấy tích cực hơn. Hãy tiếp tục động viên!';
    } else {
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

  /**
   * ============================================================================
   * 🟡 TẦNG 2: TRENDS - Xu hướng (không real-time)
   * ============================================================================
   */
  async getParentTrends(
    userId: string,
    period: 'week' | 'month',
  ): Promise<ParentTrendsDto> {
    this.logger.log(`[PARENT TRENDS] Getting ${period} trends for user ${userId}`);

    const days = period === 'week' ? 7 : 30;
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    // Get sessions for period
    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
      },
      relations: ['summary'],
      order: { startedAt: 'ASC' },
    });

    const periodSessions = sessions.filter(
      s => s.startedAt >= startDate && s.startedAt <= now,
    );

    // ========================================
    // Build daily data (với icon thay vì số %)
    // ========================================
    const dailyData = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      
      const daySessions = periodSessions.filter(s => {
        const sessionDate = s.startedAt.toISOString().split('T')[0];
        return sessionDate === dateStr;
      });

      if (daySessions.length === 0) {
        continue; // Skip days without sessions
      }

      // Calculate simple status
      const summaries = daySessions.map(s => s.summary).filter(s => s !== null);
      
      if (summaries.length === 0) {
        continue;
      }

      const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
      const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

      let status: 'good' | 'okay' | 'needs_attention';
      let icon: '😊' | '😐' | '😟';
      let note: string | undefined;

      if (avgMentalHealth >= 60 && avgStress < 50) {
        status = 'good';
        icon = '😊';
      } else if (avgMentalHealth >= 40 && avgStress < 70) {
        status = 'okay';
        icon = '😐';
        note = 'Con hơi mệt';
      } else {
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

    // ========================================
    // Calculate indicators (LOW/MEDIUM/HIGH)
    // ========================================
    const recentSummaries = periodSessions
      .slice(-7)
      .map(s => s.summary)
      .filter(s => s !== null);

    let stressLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    let focusTrend: 'INCREASING' | 'STABLE' | 'DECREASING' = 'STABLE';
    let resilience: 'GOOD' | 'OKAY' | 'NEEDS_SUPPORT' = 'GOOD';

    if (recentSummaries.length >= 3) {
      const avgStress = recentSummaries.reduce((sum, s) => sum + s.stressScore, 0) / recentSummaries.length;
      
      if (avgStress > 70) {
        stressLevel = 'HIGH';
      } else if (avgStress > 50) {
        stressLevel = 'MEDIUM';
      }

      // Focus trend
      const firstHalf = recentSummaries.slice(0, Math.floor(recentSummaries.length / 2));
      const secondHalf = recentSummaries.slice(Math.floor(recentSummaries.length / 2));

      const avgFocusFirst = firstHalf.reduce((sum, s) => sum + s.focusScore, 0) / firstHalf.length;
      const avgFocusSecond = secondHalf.reduce((sum, s) => sum + s.focusScore, 0) / secondHalf.length;

      const focusChange = avgFocusSecond - avgFocusFirst;

      if (focusChange > 10) {
        focusTrend = 'INCREASING';
      } else if (focusChange < -10) {
        focusTrend = 'DECREASING';
      }

      // Resilience
      const negativeCount = recentSummaries.filter(s => s.dominantEmotion === 'negative').length;
      
      if (negativeCount >= 5) {
        resilience = 'NEEDS_SUPPORT';
      } else if (negativeCount >= 3) {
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

  /**
   * ============================================================================
   * 🟠 TẦNG 3: ALERTS - Cảnh báo sớm
   * ============================================================================
   */
  async getParentAlerts(userId: string): Promise<ParentAlertDto[]> {
    this.logger.log(`[PARENT ALERTS] Getting alerts for user ${userId}`);

    const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);

    const alerts: ParentAlertDto[] = [];

    // ========================================
    // Only show alert if:
    // 1. Pattern is persistent (≥7 days)
    // 2. Risk level is moderate or higher
    // 3. NOT improving
    // ========================================
    const shouldAlert = 
      earlyWarning.temporalContext.isPersistent &&
      earlyWarning.riskLevel !== 'low' &&
      earlyWarning.temporalContext.trendDirection !== 'improving';

    if (!shouldAlert) {
      return [];
    }

    // ========================================
    // Build parent-friendly alert
    // ========================================
    let level: ParentAlertDto['level'];
    let icon: ParentAlertDto['icon'];
    let message: string;
    let pattern: string;
    let suggestion: string;

    if (earlyWarning.riskLevel === 'critical') {
      level = 'RED';
      icon = '🚨';
      message = 'Con có dấu hiệu mệt mỏi và căng thẳng cao trong nhiều buổi học gần đây.';
      pattern = `Kéo dài ${earlyWarning.temporalContext.daysObserved} ngày`;
      suggestion = 'Nên cho con nghỉ ngơi 1-2 ngày và trao đổi để hiểu con đang gặp khó khăn gì.';
    } else if (earlyWarning.riskLevel === 'high') {
      level = 'ORANGE';
      icon = '⚠️';
      message = 'Con gặp khó khăn kéo dài trong học tập và có vẻ ít tập trung hơn.';
      pattern = `Xuất hiện trong ${earlyWarning.temporalContext.daysObserved} buổi học gần đây`;
      suggestion = 'Hãy hỏi con xem bài nào đang khó và cần hỗ trợ thêm ở phần nào.';
    } else {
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

  /**
   * ============================================================================
   * 🔵 TẦNG 4: SUGGESTIONS - Hành động tích cực
   * ============================================================================
   */
  async getParentSuggestions(userId: string): Promise<ParentSuggestionDto[]> {
    this.logger.log(`[PARENT SUGGESTIONS] Getting suggestions for user ${userId}`);

    const earlyWarning = await this.earlyWarningService.checkEarlyWarning(userId);
    const suggestions: ParentSuggestionDto[] = [];

    // ========================================
    // Always suggest talking
    // ========================================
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

    // ========================================
    // Suggest rest if high risk
    // ========================================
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

    // ========================================
    // Suggest praise if moderate or improving
    // ========================================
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

    // ========================================
    // Suggest support if struggling
    // ========================================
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

  /**
   * ============================================================================
   * 📊 WEEKLY REPORT - Báo cáo tuần
   * ============================================================================
   */
  async getWeeklyReport(userId: string) {
    this.logger.log(`[WEEKLY REPORT] Generating for user ${userId}`);

    const overview = await this.getParentOverview(userId);
    const trends = await this.getParentTrends(userId, 'week');
    const alerts = await this.getParentAlerts(userId);
    const suggestions = await this.getParentSuggestions(userId);

    // ========================================
    // Calculate weekly stats (simple)
    // ========================================
    const goodDays = trends.dailyData.filter(d => d.status === 'good').length;
    const okayDays = trends.dailyData.filter(d => d.status === 'okay').length;
    const difficultDays = trends.dailyData.filter(d => d.status === 'needs_attention').length;

    let weekSummary: string;

    if (goodDays >= 5) {
      weekSummary = 'Tuần này con học tập rất tốt! Tinh thần tích cực và tập trung.';
    } else if (goodDays >= 3) {
      weekSummary = 'Tuần này con học tập ổn định, có một số lúc hơi mệt nhưng nhìn chung tốt.';
    } else if (difficultDays >= 4) {
      weekSummary = 'Tuần này con gặp nhiều khó khăn. Cần dành thời gian trao đổi với con.';
    } else {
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
      suggestions: suggestions.slice(0, 2), // Top 2 suggestions
      generatedAt: new Date(),
    };
  }
}