import { Injectable, Logger } from '@nestjs/common';

/**
 * ============================================================================
 * EXPLAINABLE ALERT SYSTEM
 * ============================================================================
 * Giải thích RÕ RÀNG tại sao alert được kích hoạt
 * 
 * MỤC ĐÍCH:
 * - User hiểu được "Tại sao tôi nhận được cảnh báo này?"
 * - Admin/Giám khảo hiểu được logic phía sau
 * - Tránh "black box" AI
 * 
 * OUTPUT BẮT BUỘC:
 * 1. Các yếu tố kích hoạt (trigger factors)
 * 2. Mức đóng góp (contribution weight %)
 * 3. Risk score + confidence
 * 4. Dự báo nếu không can thiệp
 */

export interface ExplainableAlert {
  alertId: string;
  alertType: string;
  severity: string;
  riskScore: number; // 0-100
  confidence: number; // 0-100
  
  // Giải thích chi tiết
  explanation: {
    summary: string; // Tóm tắt 1 câu
    triggerFactors: {
      factor: string;
      value: number | string;
      threshold: number | string;
      contribution: number; // 0-100% (mức đóng góp vào risk score)
      severity: 'critical' | 'high' | 'medium' | 'low';
      explanation: string;
    }[];
    timeline: {
      date: string;
      event: string;
      impact: string;
    }[];
  };
  
  // Dự báo
  projection: {
    ifNoIntervention: {
      estimatedDays: number;
      projectedRiskScore: number;
      likelihood: 'very_high' | 'high' | 'moderate' | 'low';
      description: string;
    };
    ifIntervention: {
      estimatedDays: number;
      projectedRiskScore: number;
      likelihood: 'very_high' | 'high' | 'moderate' | 'low';
      description: string;
    };
  };
  
  // Minh bạch
  transparency: {
    dataSource: 'real' | 'demo' | 'mixed';
    dataPeriod: { start: Date; end: Date };
    sessionsAnalyzed: number;
    algorithmVersion: string;
    lastUpdated: Date;
  };
}

@Injectable()
export class ExplainableAlertService {
  private readonly logger = new Logger(ExplainableAlertService.name);

  /**
   * ============================================================================
   * MAIN: Generate Explainable Alert
   * ============================================================================
   * Input: Alert data từ early warning system
   * Output: Giải thích chi tiết, dễ hiểu
   */
  generateExplainableAlert(
    alertId: string,
    alertType: string,
    severity: string,
    riskScore: number,
    signals: any[],
    temporalContext: any,
    metadata: {
      userId: string;
      dataPeriod: { start: Date; end: Date };
      sessionsAnalyzed: number;
      dataSource: 'real' | 'demo' | 'mixed';
    },
  ): ExplainableAlert {
    this.logger.log(`[EXPLAINABLE] Generating explanation for alert ${alertId}`);

    // ========================================
    // 1. SUMMARY (Tóm tắt 1 câu)
    // ========================================
    const summary = this.generateSummary(
      alertType,
      severity,
      riskScore,
      signals.filter(s => s.isAnomalous).length,
    );

    // ========================================
    // 2. TRIGGER FACTORS (Các yếu tố kích hoạt)
    // ========================================
    const triggerFactors = this.explainTriggerFactors(signals);

    // ========================================
    // 3. TIMELINE (Diễn biến theo thời gian)
    // ========================================
    const timeline = this.buildTimeline(temporalContext, signals);

    // ========================================
    // 4. PROJECTION (Dự báo)
    // ========================================
    const projection = this.generateProjection(
      riskScore,
      severity,
      temporalContext.trendDirection,
    );

    // ========================================
    // 5. CONFIDENCE (Độ tin cậy)
    // ========================================
    const confidence = this.calculateConfidence(
      metadata.sessionsAnalyzed,
      metadata.dataSource,
      signals.length,
    );

    return {
      alertId,
      alertType,
      severity,
      riskScore: Number(riskScore.toFixed(1)),
      confidence,
      
      explanation: {
        summary,
        triggerFactors,
        timeline,
      },
      
      projection,
      
      transparency: {
        dataSource: metadata.dataSource,
        dataPeriod: metadata.dataPeriod,
        sessionsAnalyzed: metadata.sessionsAnalyzed,
        algorithmVersion: 'v2.0-early-warning',
        lastUpdated: new Date(),
      },
    };
  }

  /**
   * ============================================================================
   * Generate Summary (Tóm tắt 1 câu)
   * ============================================================================
   */
  private generateSummary(
    alertType: string,
    severity: string,
    riskScore: number,
    anomalousCount: number,
  ): string {
    const severityText = {
      critical: 'NGHIÊM TRỌNG',
      high: 'CAO',
      moderate: 'TRUNG BÌNH',
      low: 'THẤP',
    }[severity] || 'KHÔNG XÁC ĐỊNH';

    return `Phát hiện ${anomalousCount} dấu hiệu bất thường dẫn đến mức độ nguy cơ ${severityText} (risk score: ${riskScore.toFixed(0)}/100).`;
  }

  /**
   * ============================================================================
   * Explain Trigger Factors (Chi tiết từng yếu tố)
   * ============================================================================
   */
  private explainTriggerFactors(
    signals: any[],
  ): ExplainableAlert['explanation']['triggerFactors'] {
    const anomalousSignals = signals.filter(s => s.isAnomalous);

    if (anomalousSignals.length === 0) {
      return [];
    }

    // Sort by contribution (weight * deviation)
    const sortedSignals = anomalousSignals.sort(
      (a, b) => (b.weight * b.deviationPercent) - (a.weight * a.deviationPercent),
    );

    return sortedSignals.map(signal => {
      const contribution = signal.weight * Math.abs(signal.deviationPercent);
      
      return {
        factor: this.translateFactorName(signal.name),
        value: signal.current,
        threshold: signal.baseline,
        contribution: Number(contribution.toFixed(1)),
        severity: this.determineSeverityLevel(signal.deviationPercent),
        explanation: this.generateFactorExplanation(signal),
      };
    });
  }

  /**
   * ============================================================================
   * Translate Factor Name (Tên dễ hiểu)
   * ============================================================================
   */
  private translateFactorName(factorName: string): string {
    const translations = {
      engagement_drop: 'Giảm tần suất học tập',
      abandonment_increase: 'Tăng tỷ lệ bỏ dở bài tập',
      duration_drop: 'Giảm thời lượng mỗi phiên học',
      mental_health_drop: 'Sụt giảm sức khỏe tinh thần',
      stress_increase: 'Tăng mức độ căng thẳng',
      focus_drop: 'Giảm khả năng tập trung',
    };

    return translations[factorName] || factorName;
  }

  /**
   * ============================================================================
   * Determine Severity Level
   * ============================================================================
   */
  private determineSeverityLevel(
    deviationPercent: number,
  ): 'critical' | 'high' | 'medium' | 'low' {
    const absDeviation = Math.abs(deviationPercent);

    if (absDeviation >= 50) return 'critical';
    if (absDeviation >= 35) return 'high';
    if (absDeviation >= 20) return 'medium';
    return 'low';
  }

  /**
   * ============================================================================
   * Generate Factor Explanation (Giải thích từng yếu tố)
   * ============================================================================
   */
  private generateFactorExplanation(signal: any): string {
    const change = signal.deviationPercent;
    const absChange = Math.abs(change);

    const templates = {
      engagement_drop: `Bạn giảm ${absChange.toFixed(0)}% số lượng sessions học so với mức bình thường (${signal.baseline.toFixed(1)} → ${signal.current.toFixed(1)} sessions/tuần). Đây là dấu hiệu SỚM cho thấy động lực đang giảm sút.`,
      
      abandonment_increase: `Tỷ lệ bỏ dở bài tập tăng ${absChange.toFixed(0)}% (từ ${(signal.baseline * 100).toFixed(0)}% lên ${(signal.current * 100).toFixed(0)}%). Điều này cho thấy bạn đang gặp khó khăn hoặc mất kiên nhẫn với nội dung học.`,
      
      duration_drop: `Thời lượng mỗi phiên học giảm ${absChange.toFixed(0)}% (từ ${signal.baseline.toFixed(0)} phút xuống ${signal.current.toFixed(0)} phút). Có thể bạn đang mệt mỏi hoặc khó tập trung hơn trước.`,
      
      mental_health_drop: `Chỉ số sức khỏe tinh thần giảm ${absChange.toFixed(0)}% so với baseline cá nhân của bạn. Đây là dấu hiệu CẦN QUAN TÂM.`,
      
      stress_increase: `Mức độ stress tăng ${absChange.toFixed(0)}% trong thời gian gần đây. Nếu không được xử lý, có thể dẫn đến kiệt sức.`,
      
      focus_drop: `Khả năng tập trung giảm ${absChange.toFixed(0)}%. Môi trường học tập hoặc trạng thái tinh thần có thể đang ảnh hưởng đến hiệu suất.`,
    };

    return templates[signal.name] || `${signal.name}: thay đổi ${change.toFixed(1)}%`;
  }

  /**
   * ============================================================================
   * Build Timeline (Diễn biến theo thời gian)
   * ============================================================================
   */
  private buildTimeline(
    temporalContext: any,
    signals: any[],
  ): ExplainableAlert['explanation']['timeline'] {
    const timeline = [];

    // Event 1: Pattern started
    if (temporalContext.daysObserved > 0) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - temporalContext.daysObserved);

      timeline.push({
        date: startDate.toISOString().split('T')[0],
        event: 'Bắt đầu phát hiện thay đổi',
        impact: 'Các chỉ số bắt đầu lệch khỏi baseline cá nhân',
      });
    }

    // Event 2: Pattern confirmed (if persistent)
    if (temporalContext.isPersistent) {
      const confirmDate = new Date();
      confirmDate.setDate(confirmDate.getDate() - 3);

      timeline.push({
        date: confirmDate.toISOString().split('T')[0],
        event: 'Xác nhận pattern kéo dài',
        impact: `Pattern đã kéo dài ${temporalContext.daysObserved} ngày, không phải tạm thời`,
      });
    }

    // Event 3: Current status
    timeline.push({
      date: new Date().toISOString().split('T')[0],
      event: 'Đánh giá hiện tại',
      impact: temporalContext.trendDirection === 'declining' 
        ? 'Xu hướng đang XẤU ĐI, cần can thiệp ngay'
        : temporalContext.trendDirection === 'improving'
        ? 'Xu hướng đang CẢI THIỆN, tiếp tục theo dõi'
        : 'Xu hướng ỔN ĐỊNH, duy trì cảnh giác',
    });

    return timeline;
  }

  /**
   * ============================================================================
   * Generate Projection (Dự báo)
   * ============================================================================
   */
  private generateProjection(
    currentRisk: number,
    severity: string,
    trendDirection: string,
  ): ExplainableAlert['projection'] {
    // ========================================
    // Scenario 1: NO INTERVENTION
    // ========================================
    let noInterventionDays: number;
    let noInterventionRisk: number;
    let noInterventionLikelihood: 'very_high' | 'high' | 'moderate' | 'low';

    if (severity === 'critical') {
      noInterventionDays = 3;
      noInterventionRisk = Math.min(currentRisk + 25, 100);
      noInterventionLikelihood = 'very_high';
    } else if (severity === 'high') {
      noInterventionDays = 7;
      noInterventionRisk = Math.min(currentRisk + 20, 100);
      noInterventionLikelihood = 'high';
    } else {
      noInterventionDays = 14;
      noInterventionRisk = Math.min(currentRisk + 15, 100);
      noInterventionLikelihood = 'moderate';
    }

    // Adjust based on trend
    if (trendDirection === 'declining') {
      noInterventionDays = Math.ceil(noInterventionDays * 0.7);
      noInterventionRisk = Math.min(noInterventionRisk + 10, 100);
    }

    const noInterventionDesc = 
      `Trong ${noInterventionDays} ngày tới, risk score có thể tăng lên ${noInterventionRisk.toFixed(0)}/100. ` +
      `Khả năng xảy ra khủng hoảng sức khỏe tinh thần: ${this.translateLikelihood(noInterventionLikelihood)}.`;

    // ========================================
    // Scenario 2: WITH INTERVENTION
    // ========================================
    let interventionDays: number;
    let interventionRisk: number;
    let interventionLikelihood: 'very_high' | 'high' | 'moderate' | 'low';

    if (severity === 'critical') {
      interventionDays = 14;
      interventionRisk = Math.max(currentRisk - 30, 20);
      interventionLikelihood = 'low';
    } else if (severity === 'high') {
      interventionDays = 10;
      interventionRisk = Math.max(currentRisk - 25, 25);
      interventionLikelihood = 'low';
    } else {
      interventionDays = 7;
      interventionRisk = Math.max(currentRisk - 20, 30);
      interventionLikelihood = 'very_low' as any; // Safe
    }

    const interventionDesc = 
      `Nếu thực hiện can thiệp ngay, trong ${interventionDays} ngày risk score có thể giảm xuống ${interventionRisk.toFixed(0)}/100. ` +
      `Khả năng phục hồi: ${this.translateLikelihood(interventionLikelihood)}.`;

    return {
      ifNoIntervention: {
        estimatedDays: noInterventionDays,
        projectedRiskScore: Number(noInterventionRisk.toFixed(1)),
        likelihood: noInterventionLikelihood,
        description: noInterventionDesc,
      },
      ifIntervention: {
        estimatedDays: interventionDays,
        projectedRiskScore: Number(interventionRisk.toFixed(1)),
        likelihood: interventionLikelihood,
        description: interventionDesc,
      },
    };
  }

  /**
   * ============================================================================
   * Translate Likelihood
   * ============================================================================
   */
  private translateLikelihood(likelihood: string): string {
    const translations = {
      very_high: 'RẤT CAO',
      high: 'CAO',
      moderate: 'TRUNG BÌNH',
      low: 'THẤP',
      very_low: 'RẤT THẤP',
    };

    return translations[likelihood] || likelihood;
  }

  /**
   * ============================================================================
   * Calculate Confidence
   * ============================================================================
   */
  private calculateConfidence(
    sessionsAnalyzed: number,
    dataSource: string,
    signalsCount: number,
  ): number {
    let confidence = 60; // Base

    // More sessions = higher confidence
    if (sessionsAnalyzed >= 20) {
      confidence += 20;
    } else if (sessionsAnalyzed >= 10) {
      confidence += 15;
    } else if (sessionsAnalyzed >= 5) {
      confidence += 10;
    }

    // Real data = higher confidence
    if (dataSource === 'real') {
      confidence += 15;
    } else if (dataSource === 'demo') {
      confidence -= 10;
    }

    // More signals = higher confidence
    if (signalsCount >= 4) {
      confidence += 10;
    } else if (signalsCount >= 3) {
      confidence += 5;
    }

    return Math.max(40, Math.min(95, Math.round(confidence)));
  }
}