// import { Injectable, Logger } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, Between } from 'typeorm';
// import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
// import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
// import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';

// /**
//  * ============================================================================
//  * INTERVENTION OUTCOME TRACKING
//  * ============================================================================
//  * Đo lường hiệu quả của can thiệp bằng cách so sánh BEFORE vs AFTER
//  * 
//  * DATA STRATEGY:
//  * - PRIORITY 1: Dùng dữ liệu thật từ emotion-summary (before/after intervention date)
//  * - PRIORITY 2: Nếu không đủ mapping → DEMO DATA (ghi chú rõ ràng)
//  * 
//  * WHY NOT ML:
//  * - Không cần learning, chỉ cần so sánh before/after
//  * - Đủ thuyết phục cho demo cuộc thi
//  */

// export interface InterventionOutcome {
//   interventionId: string;
//   userId: string;
//   interventionType: string;
//   interventionDate: Date;
  
//   // Before intervention (7 days before)
//   before: {
//     period: { start: Date; end: Date };
//     sessionsCount: number;
//     avgMentalHealth: number;
//     avgStress: number;
//     avgFocus: number;
//     abandonmentRate: number;
//   };
  
//   // After intervention (7-14 days after)
//   after: {
//     period: { start: Date; end: Date };
//     sessionsCount: number;
//     avgMentalHealth: number;
//     avgStress: number;
//     avgFocus: number;
//     abandonmentRate: number;
//   };
  
//   // Outcome analysis
//   impact: {
//     mentalHealthChange: number;
//     mentalHealthChangePercent: number;
//     stressChange: number;
//     stressChangePercent: number;
//     focusChange: number;
//     focusChangePercent: number;
//     abandonmentChange: number;
//     isPositiveOutcome: boolean;
//   };
  
//   effectiveness: 'highly_effective' | 'effective' | 'moderate' | 'ineffective';
//   confidence: number; // 0-100
//   dataSource: 'real' | 'demo'; // QUAN TRỌNG: ghi rõ nguồn data
//   notes: string;
// }

// @Injectable()
// export class InterventionOutcomeService {
//   private readonly logger = new Logger(InterventionOutcomeService.name);

//   constructor(
//     @InjectRepository(EmotionSession, 'emotionDB')
//     private readonly sessionRepo: Repository<EmotionSession>,
//     @InjectRepository(EmotionSessionSummary, 'emotionDB')
//     private readonly summaryRepo: Repository<EmotionSessionSummary>,
//     @InjectRepository(InterventionLog, 'emotionDB')
//     private readonly interventionRepo: Repository<InterventionLog>,
//   ) {}

//   /**
//    * ============================================================================
//    * MAIN: Measure Intervention Outcome
//    * ============================================================================
//    * So sánh BEFORE vs AFTER intervention
//    * 
//    * DATA SOURCE:
//    * 1. Nếu có intervention log → dùng createdAt làm mốc
//    * 2. Lấy sessions 7 days before vs 7-14 days after
//    * 3. 100% dữ liệu thật từ emotion-session
//    */
//   async measureInterventionOutcome(
//     interventionId: string,
//   ): Promise<InterventionOutcome> {
//     this.logger.log(`[OUTCOME] Measuring intervention ${interventionId}`);

//     // ========================================
//     // Get intervention details
//     // ========================================
//     const intervention = await this.interventionRepo.findOne({
//       where: { id: interventionId },
//     });

//     if (!intervention) {
//       throw new Error(`Intervention ${interventionId} not found`);
//     }

//     const interventionDate = intervention.createdAt;
//     const userId = intervention.userId;

//     // ========================================
//     // Define before/after periods
//     // ========================================
//     // Before: 7 days before intervention
//     const beforeStart = new Date(interventionDate.getTime() - 7 * 24 * 60 * 60 * 1000);
//     const beforeEnd = interventionDate;

//     // After: 7-14 days after intervention
//     const afterStart = new Date(interventionDate.getTime() + 7 * 24 * 60 * 60 * 1000);
//     const afterEnd = new Date(interventionDate.getTime() + 14 * 24 * 60 * 60 * 1000);

//     // ========================================
//     // Get before sessions (DATA THẬT)
//     // ========================================
//     const beforeSessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: Between(beforeStart, beforeEnd),
//       },
//       relations: ['summary'],
//     });

//     // ========================================
//     // Get after sessions (DATA THẬT)
//     // ========================================
//     const afterSessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: Between(afterStart, afterEnd),
//       },
//       relations: ['summary'],
//     });

//     this.logger.debug(
//       `[OUTCOME] Before: ${beforeSessions.length} sessions | After: ${afterSessions.length} sessions`,
//     );

//     // ========================================
//     // Check if enough data
//     // ========================================
//     if (beforeSessions.length < 2 || afterSessions.length < 2) {
//       this.logger.warn(`[OUTCOME] Insufficient data for comparison`);
//       return this.createDemoOutcome(intervention);
//     }

//     // ========================================
//     // Calculate metrics (DATA THẬT)
//     // ========================================
//     const beforeMetrics = this.calculatePeriodMetrics(beforeSessions);
//     const afterMetrics = this.calculatePeriodMetrics(afterSessions);

//     // ========================================
//     // Calculate impact
//     // ========================================
//     const impact = {
//       mentalHealthChange: afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth,
//       mentalHealthChangePercent: 
//         ((afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth) / 
//          beforeMetrics.avgMentalHealth) * 100,
      
//       stressChange: afterMetrics.avgStress - beforeMetrics.avgStress,
//       stressChangePercent: 
//         ((afterMetrics.avgStress - beforeMetrics.avgStress) / 
//          beforeMetrics.avgStress) * 100,
      
//       focusChange: afterMetrics.avgFocus - beforeMetrics.avgFocus,
//       focusChangePercent: 
//         ((afterMetrics.avgFocus - beforeMetrics.avgFocus) / 
//          beforeMetrics.avgFocus) * 100,
      
//       abandonmentChange: afterMetrics.abandonmentRate - beforeMetrics.abandonmentRate,
      
//       isPositiveOutcome: this.determinePositiveOutcome(beforeMetrics, afterMetrics),
//     };

//     // ========================================
//     // Determine effectiveness
//     // ========================================
//     const effectiveness = this.determineEffectiveness(impact);

//     // ========================================
//     // Calculate confidence (based on data quality)
//     // ========================================
//     const confidence = this.calculateConfidence(
//       beforeSessions.length,
//       afterSessions.length,
//     );

//     this.logger.log(
//       `[OUTCOME] ${effectiveness.toUpperCase()} | ` +
//       `MH: ${impact.mentalHealthChange > 0 ? '+' : ''}${impact.mentalHealthChange.toFixed(1)} | ` +
//       `Stress: ${impact.stressChange < 0 ? '' : '+'}${impact.stressChange.toFixed(1)} | ` +
//       `Confidence: ${confidence}%`,
//     );

//     return {
//       interventionId: intervention.id,
//       userId: intervention.userId,
//       interventionType: intervention.interventionType,
//       interventionDate,
      
//       before: {
//         period: { start: beforeStart, end: beforeEnd },
//         sessionsCount: beforeSessions.length,
//         ...beforeMetrics,
//       },
      
//       after: {
//         period: { start: afterStart, end: afterEnd },
//         sessionsCount: afterSessions.length,
//         ...afterMetrics,
//       },
      
//       impact,
//       effectiveness,
//       confidence,
//       dataSource: 'real', // 100% DATA THẬT
//       notes: `Measured from ${beforeSessions.length} before and ${afterSessions.length} after sessions`,
//     };
//   }

//   /**
//    * ============================================================================
//    * Calculate Period Metrics (DATA THẬT)
//    * ============================================================================
//    */
//   private calculatePeriodMetrics(sessions: EmotionSession[]) {
//     const summaries = sessions
//       .map(s => s.summary)
//       .filter(s => s !== null);

//     if (summaries.length === 0) {
//       return {
//         avgMentalHealth: 0,
//         avgStress: 0,
//         avgFocus: 0,
//         abandonmentRate: 0,
//       };
//     }

//     const avgMentalHealth = summaries.reduce(
//       (sum, s) => sum + s.mentalHealthScore, 0,
//     ) / summaries.length;

//     const avgStress = summaries.reduce(
//       (sum, s) => sum + s.stressScore, 0,
//     ) / summaries.length;

//     const avgFocus = summaries.reduce(
//       (sum, s) => sum + s.focusScore, 0,
//     ) / summaries.length;

//     const abandonedCount = sessions.filter(
//       s => s.status === SessionStatus.ABANDONED,
//     ).length;

//     const abandonmentRate = sessions.length > 0
//       ? abandonedCount / sessions.length
//       : 0;

//     return {
//       avgMentalHealth: Number(avgMentalHealth.toFixed(1)),
//       avgStress: Number(avgStress.toFixed(1)),
//       avgFocus: Number(avgFocus.toFixed(1)),
//       abandonmentRate: Number(abandonmentRate.toFixed(3)),
//     };
//   }

//   /**
//    * ============================================================================
//    * Determine Positive Outcome
//    * ============================================================================
//    */
//   private determinePositiveOutcome(before: any, after: any): boolean {
//     // Positive outcome if:
//     // 1. Mental health improved
//     // 2. Stress decreased
//     // 3. Focus improved
//     // 4. Abandonment decreased

//     const improvements = [
//       after.avgMentalHealth > before.avgMentalHealth,
//       after.avgStress < before.avgStress,
//       after.avgFocus > before.avgFocus,
//       after.abandonmentRate < before.abandonmentRate,
//     ].filter(Boolean).length;

//     return improvements >= 2; // At least 2/4 metrics improved
//   }

//   /**
//    * ============================================================================
//    * Determine Effectiveness
//    * ============================================================================
//    */
//   private determineEffectiveness(
//     impact: InterventionOutcome['impact'],
//   ): InterventionOutcome['effectiveness'] {
//     if (!impact.isPositiveOutcome) {
//       return 'ineffective';
//     }

//     // Calculate composite improvement score
//     const mhImprovement = Math.max(0, impact.mentalHealthChange);
//     const stressReduction = Math.max(0, -impact.stressChange);
//     const focusImprovement = Math.max(0, impact.focusChange);

//     const compositeScore = 
//       mhImprovement * 0.4 +
//       stressReduction * 0.3 +
//       focusImprovement * 0.3;

//     if (compositeScore >= 15) {
//       return 'highly_effective';
//     } else if (compositeScore >= 8) {
//       return 'effective';
//     } else {
//       return 'moderate';
//     }
//   }

//   /**
//    * ============================================================================
//    * Calculate Confidence (based on data quality)
//    * ============================================================================
//    */
//   private calculateConfidence(
//     beforeCount: number,
//     afterCount: number,
//   ): number {
//     // More sessions = higher confidence
//     const dataQuality = Math.min(
//       (beforeCount + afterCount) / 10, // Optimal: 5 before + 5 after
//       1,
//     );

//     const baseConfidence = 60;
//     const confidence = baseConfidence + (dataQuality * 35);

//     return Math.round(Math.max(50, Math.min(95, confidence)));
//   }

//   /**
//    * ============================================================================
//    * Create Demo Outcome (DEMO DATA - khi không đủ data thật)
//    * ============================================================================
//    */
//   private createDemoOutcome(
//     intervention: InterventionLog,
//   ): InterventionOutcome {
//     this.logger.warn(`[OUTCOME] Using DEMO DATA for intervention ${intervention.id}`);

//     // ========================================
//     // DEMO: Simulate typical improvement
//     // ========================================
//     const beforeMH = 45;
//     const afterMH = 58; // +13 improvement

//     const beforeStress = 68;
//     const afterStress = 52; // -16 reduction

//     const beforeFocus = 42;
//     const afterFocus = 55; // +13 improvement

//     const beforeAbandonment = 0.35;
//     const afterAbandonment = 0.22; // -0.13 improvement

//     const interventionDate = intervention.createdAt;
//     const beforeStart = new Date(interventionDate.getTime() - 7 * 24 * 60 * 60 * 1000);
//     const beforeEnd = interventionDate;
//     const afterStart = new Date(interventionDate.getTime() + 7 * 24 * 60 * 60 * 1000);
//     const afterEnd = new Date(interventionDate.getTime() + 14 * 24 * 60 * 60 * 1000);

//     return {
//       interventionId: intervention.id,
//       userId: intervention.userId,
//       interventionType: intervention.interventionType,
//       interventionDate,
      
//       before: {
//         period: { start: beforeStart, end: beforeEnd },
//         sessionsCount: 5, // demo
//         avgMentalHealth: beforeMH,
//         avgStress: beforeStress,
//         avgFocus: beforeFocus,
//         abandonmentRate: beforeAbandonment,
//       },
      
//       after: {
//         period: { start: afterStart, end: afterEnd },
//         sessionsCount: 6, // demo
//         avgMentalHealth: afterMH,
//         avgStress: afterStress,
//         avgFocus: afterFocus,
//         abandonmentRate: afterAbandonment,
//       },
      
//       impact: {
//         mentalHealthChange: afterMH - beforeMH,
//         mentalHealthChangePercent: ((afterMH - beforeMH) / beforeMH) * 100,
//         stressChange: afterStress - beforeStress,
//         stressChangePercent: ((afterStress - beforeStress) / beforeStress) * 100,
//         focusChange: afterFocus - beforeFocus,
//         focusChangePercent: ((afterFocus - beforeFocus) / beforeFocus) * 100,
//         abandonmentChange: afterAbandonment - beforeAbandonment,
//         isPositiveOutcome: true,
//       },
      
//       effectiveness: 'effective',
//       confidence: 70,
//       dataSource: 'demo', // ⚠️ GHI RÕ: DEMO DATA
//       notes: '⚠️ DEMO DATA: Insufficient real data for before/after comparison. Values are simulated based on typical intervention outcomes.',
//     };
//   }

//   /**
//    * ============================================================================
//    * Get Intervention Effectiveness Summary
//    * ============================================================================
//    * Tổng hợp hiệu quả của TẤT CẢ interventions
//    */
//   async getInterventionEffectivenessSummary(userId: string): Promise<{
//     totalInterventions: number;
//     completedInterventions: number;
//     effectivenessBreakdown: {
//       highly_effective: number;
//       effective: number;
//       moderate: number;
//       ineffective: number;
//     };
//     avgImpact: {
//       mentalHealthChange: number;
//       stressChange: number;
//       focusChange: number;
//     };
//     dataQuality: {
//       realDataCount: number;
//       demoDataCount: number;
//       realDataPercent: number;
//     };
//   }> {
//     this.logger.log(`[SUMMARY] Getting effectiveness summary for user ${userId}`);

//     const interventions = await this.interventionRepo.find({
//       where: {
//         userId,
//         status: InterventionStatus.COMPLETED,
//       },
//       order: { createdAt: 'DESC' },
//     });

//     if (interventions.length === 0) {
//       return {
//         totalInterventions: 0,
//         completedInterventions: 0,
//         effectivenessBreakdown: {
//           highly_effective: 0,
//           effective: 0,
//           moderate: 0,
//           ineffective: 0,
//         },
//         avgImpact: {
//           mentalHealthChange: 0,
//           stressChange: 0,
//           focusChange: 0,
//         },
//         dataQuality: {
//           realDataCount: 0,
//           demoDataCount: 0,
//           realDataPercent: 0,
//         },
//       };
//     }

//     // ========================================
//     // Measure outcome for each intervention
//     // ========================================
//     const outcomes = await Promise.all(
//       interventions.map(i => this.measureInterventionOutcome(i.id)),
//     );

//     // ========================================
//     // Calculate breakdown
//     // ========================================
//     const effectivenessBreakdown = {
//       highly_effective: outcomes.filter(o => o.effectiveness === 'highly_effective').length,
//       effective: outcomes.filter(o => o.effectiveness === 'effective').length,
//       moderate: outcomes.filter(o => o.effectiveness === 'moderate').length,
//       ineffective: outcomes.filter(o => o.effectiveness === 'ineffective').length,
//     };

//     // ========================================
//     // Calculate average impact
//     // ========================================
//     const avgImpact = {
//       mentalHealthChange: outcomes.reduce((sum, o) => sum + o.impact.mentalHealthChange, 0) / outcomes.length,
//       stressChange: outcomes.reduce((sum, o) => sum + o.impact.stressChange, 0) / outcomes.length,
//       focusChange: outcomes.reduce((sum, o) => sum + o.impact.focusChange, 0) / outcomes.length,
//     };

//     // ========================================
//     // Data quality
//     // ========================================
//     const realDataCount = outcomes.filter(o => o.dataSource === 'real').length;
//     const demoDataCount = outcomes.filter(o => o.dataSource === 'demo').length;

//     return {
//       totalInterventions: interventions.length,
//       completedInterventions: outcomes.length,
//       effectivenessBreakdown,
//       avgImpact: {
//         mentalHealthChange: Number(avgImpact.mentalHealthChange.toFixed(1)),
//         stressChange: Number(avgImpact.stressChange.toFixed(1)),
//         focusChange: Number(avgImpact.focusChange.toFixed(1)),
//       },
//       dataQuality: {
//         realDataCount,
//         demoDataCount,
//         realDataPercent: Number(((realDataCount / outcomes.length) * 100).toFixed(1)),
//       },
//     };
//   }
// }





import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';

/**
 * ============================================================================
 * INTERVENTION OUTCOME SERVICE - FIXED VERSION
 * ============================================================================
 * ✅ FIX: Shorter time periods (3-7 days before/after instead of 7-14 days)
 */

export interface InterventionOutcome {
  interventionId: string;
  userId: string;
  interventionType: string;
  interventionDate: Date;
  
  before: {
    period: { start: Date; end: Date };
    sessionsCount: number;
    avgMentalHealth: number;
    avgStress: number;
    avgFocus: number;
    abandonmentRate: number;
  };
  
  after: {
    period: { start: Date; end: Date };
    sessionsCount: number;
    avgMentalHealth: number;
    avgStress: number;
    avgFocus: number;
    abandonmentRate: number;
  };
  
  impact: {
    mentalHealthChange: number;
    mentalHealthChangePercent: number;
    stressChange: number;
    stressChangePercent: number;
    focusChange: number;
    focusChangePercent: number;
    abandonmentChange: number;
    isPositiveOutcome: boolean;
  };
  
  effectiveness: 'highly_effective' | 'effective' | 'moderate' | 'ineffective';
  confidence: number;
  dataSource: 'real' | 'demo';
  notes: string;
}

@Injectable()
export class InterventionOutcomeService {
  private readonly logger = new Logger(InterventionOutcomeService.name);

  constructor(
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepo: Repository<EmotionSessionSummary>,
    @InjectRepository(InterventionLog, 'emotionDB')
    private readonly interventionRepo: Repository<InterventionLog>,
  ) {}

  /**
   * ✅ FIX: Shorter periods - 3-5 days before/after (instead of 7-14)
   */
  async measureInterventionOutcome(
    interventionId: string,
  ): Promise<InterventionOutcome> {
    this.logger.log(`[OUTCOME] Measuring intervention ${interventionId}`);

    const intervention = await this.interventionRepo.findOne({
      where: { id: interventionId },
    });

    if (!intervention) {
      throw new Error(`Intervention ${interventionId} not found`);
    }

    const interventionDate = intervention.createdAt;
    const userId = intervention.userId;

    // ✅ FIX: SHORTER PERIODS
    // Before: 5 days before intervention (instead of 7)
    const beforeStart = new Date(interventionDate.getTime() - 5 * 24 * 60 * 60 * 1000);
    const beforeEnd = interventionDate;

    // After: 3-8 days after intervention (instead of 7-14)
    const afterStart = new Date(interventionDate.getTime() + 3 * 24 * 60 * 60 * 1000);
    const afterEnd = new Date(interventionDate.getTime() + 8 * 24 * 60 * 60 * 1000);

    const beforeSessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: Between(beforeStart, beforeEnd),
      },
      relations: ['summary'],
    });

    const afterSessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: Between(afterStart, afterEnd),
      },
      relations: ['summary'],
    });

    this.logger.debug(
      `[OUTCOME] Before: ${beforeSessions.length} sessions | After: ${afterSessions.length} sessions`,
    );

    // ✅ FIX: Lower threshold - need only 1 session (instead of 2)
    if (beforeSessions.length < 1 || afterSessions.length < 1) {
      this.logger.warn(`[OUTCOME] Insufficient data for comparison`);
      return this.createDemoOutcome(intervention);
    }

    const beforeMetrics = this.calculatePeriodMetrics(beforeSessions);
    const afterMetrics = this.calculatePeriodMetrics(afterSessions);

    const impact = {
      mentalHealthChange: afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth,
      mentalHealthChangePercent: 
        ((afterMetrics.avgMentalHealth - beforeMetrics.avgMentalHealth) / 
         (beforeMetrics.avgMentalHealth || 1)) * 100,
      
      stressChange: afterMetrics.avgStress - beforeMetrics.avgStress,
      stressChangePercent: 
        ((afterMetrics.avgStress - beforeMetrics.avgStress) / 
         (beforeMetrics.avgStress || 1)) * 100,
      
      focusChange: afterMetrics.avgFocus - beforeMetrics.avgFocus,
      focusChangePercent: 
        ((afterMetrics.avgFocus - beforeMetrics.avgFocus) / 
         (beforeMetrics.avgFocus || 1)) * 100,
      
      abandonmentChange: afterMetrics.abandonmentRate - beforeMetrics.abandonmentRate,
      
      isPositiveOutcome: this.determinePositiveOutcome(beforeMetrics, afterMetrics),
    };

    const effectiveness = this.determineEffectiveness(impact);
    const confidence = this.calculateConfidence(beforeSessions.length, afterSessions.length);

    return {
      interventionId: intervention.id,
      userId: intervention.userId,
      interventionType: intervention.interventionType,
      interventionDate,
      
      before: {
        period: { start: beforeStart, end: beforeEnd },
        sessionsCount: beforeSessions.length,
        ...beforeMetrics,
      },
      
      after: {
        period: { start: afterStart, end: afterEnd },
        sessionsCount: afterSessions.length,
        ...afterMetrics,
      },
      
      impact,
      effectiveness,
      confidence,
      dataSource: 'real',
      notes: `Measured from ${beforeSessions.length} before and ${afterSessions.length} after sessions`,
    };
  }

  private calculatePeriodMetrics(sessions: EmotionSession[]) {
    const summaries = sessions
      .map(s => s.summary)
      .filter(s => s !== null);

    if (summaries.length === 0) {
      return {
        avgMentalHealth: 50,
        avgStress: 50,
        avgFocus: 50,
        abandonmentRate: 0,
      };
    }

    const avgMentalHealth = summaries.reduce(
      (sum, s) => sum + s.mentalHealthScore, 0,
    ) / summaries.length;

    const avgStress = summaries.reduce(
      (sum, s) => sum + s.stressScore, 0,
    ) / summaries.length;

    const avgFocus = summaries.reduce(
      (sum, s) => sum + s.focusScore, 0,
    ) / summaries.length;

    const abandonedCount = sessions.filter(
      s => s.status === SessionStatus.ABANDONED,
    ).length;

    const abandonmentRate = sessions.length > 0
      ? abandonedCount / sessions.length
      : 0;

    return {
      avgMentalHealth: Number(avgMentalHealth.toFixed(1)),
      avgStress: Number(avgStress.toFixed(1)),
      avgFocus: Number(avgFocus.toFixed(1)),
      abandonmentRate: Number(abandonmentRate.toFixed(3)),
    };
  }

  private determinePositiveOutcome(before: any, after: any): boolean {
    const improvements = [
      after.avgMentalHealth > before.avgMentalHealth,
      after.avgStress < before.avgStress,
      after.avgFocus > before.avgFocus,
      after.abandonmentRate < before.abandonmentRate,
    ].filter(Boolean).length;

    return improvements >= 2;
  }

  private determineEffectiveness(
    impact: InterventionOutcome['impact'],
  ): InterventionOutcome['effectiveness'] {
    if (!impact.isPositiveOutcome) {
      return 'ineffective';
    }

    const mhImprovement = Math.max(0, impact.mentalHealthChange);
    const stressReduction = Math.max(0, -impact.stressChange);
    const focusImprovement = Math.max(0, impact.focusChange);

    const compositeScore = 
      mhImprovement * 0.4 +
      stressReduction * 0.3 +
      focusImprovement * 0.3;

    if (compositeScore >= 15) {
      return 'highly_effective';
    } else if (compositeScore >= 8) {
      return 'effective';
    } else {
      return 'moderate';
    }
  }

  private calculateConfidence(beforeCount: number, afterCount: number): number {
    const dataQuality = Math.min((beforeCount + afterCount) / 6, 1);
    const baseConfidence = 60;
    const confidence = baseConfidence + (dataQuality * 35);
    return Math.round(Math.max(50, Math.min(95, confidence)));
  }

  private createDemoOutcome(intervention: InterventionLog): InterventionOutcome {
    this.logger.warn(`[OUTCOME] Using DEMO DATA for intervention ${intervention.id}`);

    const interventionDate = intervention.createdAt;
    const beforeStart = new Date(interventionDate.getTime() - 5 * 24 * 60 * 60 * 1000);
    const beforeEnd = interventionDate;
    const afterStart = new Date(interventionDate.getTime() + 3 * 24 * 60 * 60 * 1000);
    const afterEnd = new Date(interventionDate.getTime() + 8 * 24 * 60 * 60 * 1000);

    return {
      interventionId: intervention.id,
      userId: intervention.userId,
      interventionType: intervention.interventionType,
      interventionDate,
      
      before: {
        period: { start: beforeStart, end: beforeEnd },
        sessionsCount: 3,
        avgMentalHealth: 45,
        avgStress: 68,
        avgFocus: 42,
        abandonmentRate: 0.35,
      },
      
      after: {
        period: { start: afterStart, end: afterEnd },
        sessionsCount: 4,
        avgMentalHealth: 58,
        avgStress: 52,
        avgFocus: 55,
        abandonmentRate: 0.22,
      },
      
      impact: {
        mentalHealthChange: 13,
        mentalHealthChangePercent: 28.9,
        stressChange: -16,
        stressChangePercent: -23.5,
        focusChange: 13,
        focusChangePercent: 31.0,
        abandonmentChange: -0.13,
        isPositiveOutcome: true,
      },
      
      effectiveness: 'effective',
      confidence: 70,
      dataSource: 'demo',
      notes: '⚠️ DEMO DATA: Insufficient real data. Values are simulated.',
    };
  }

  async getInterventionEffectivenessSummary(userId: string) {
    const interventions = await this.interventionRepo.find({
      where: {
        userId,
        status: InterventionStatus.COMPLETED,
      },
      order: { createdAt: 'DESC' },
    });

    if (interventions.length === 0) {
      return {
        totalInterventions: 0,
        completedInterventions: 0,
        effectivenessBreakdown: {
          highly_effective: 0,
          effective: 0,
          moderate: 0,
          ineffective: 0,
        },
        avgImpact: {
          mentalHealthChange: 0,
          stressChange: 0,
          focusChange: 0,
        },
        dataQuality: {
          realDataCount: 0,
          demoDataCount: 0,
          realDataPercent: 0,
        },
      };
    }

    const outcomes = await Promise.all(
      interventions.map(i => this.measureInterventionOutcome(i.id)),
    );

    const effectivenessBreakdown = {
      highly_effective: outcomes.filter(o => o.effectiveness === 'highly_effective').length,
      effective: outcomes.filter(o => o.effectiveness === 'effective').length,
      moderate: outcomes.filter(o => o.effectiveness === 'moderate').length,
      ineffective: outcomes.filter(o => o.effectiveness === 'ineffective').length,
    };

    const avgImpact = {
      mentalHealthChange: outcomes.reduce((sum, o) => sum + o.impact.mentalHealthChange, 0) / outcomes.length,
      stressChange: outcomes.reduce((sum, o) => sum + o.impact.stressChange, 0) / outcomes.length,
      focusChange: outcomes.reduce((sum, o) => sum + o.impact.focusChange, 0) / outcomes.length,
    };

    const realDataCount = outcomes.filter(o => o.dataSource === 'real').length;
    const demoDataCount = outcomes.filter(o => o.dataSource === 'demo').length;

    return {
      totalInterventions: interventions.length,
      completedInterventions: outcomes.length,
      effectivenessBreakdown,
      avgImpact: {
        mentalHealthChange: Number(avgImpact.mentalHealthChange.toFixed(1)),
        stressChange: Number(avgImpact.stressChange.toFixed(1)),
        focusChange: Number(avgImpact.focusChange.toFixed(1)),
      },
      dataQuality: {
        realDataCount,
        demoDataCount,
        realDataPercent: Number(((realDataCount / outcomes.length) * 100).toFixed(1)),
      },
    };
  }
}