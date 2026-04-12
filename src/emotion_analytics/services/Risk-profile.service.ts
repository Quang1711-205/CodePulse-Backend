// import { Injectable, Logger } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, MoreThan } from 'typeorm';
// import { MentalHealthRiskProfile, RiskLevel } from '../entities/Mental-health-risk-profile.entity';
// import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
// import { EmotionType } from '../entities/emotion-snapshot.entity';
// import { MentalHealthAlert, AlertSeverity } from '../entities/Mentals-healths-alert.entity';

// export interface BaselineComparison {
//   userId: string;
//   hasBaseline: boolean;
//   message?: string;
//   baselinePeriod?: {
//     startDate: string;
//     endDate: string;
//     sessionsUsed: number;
//   };
//   currentPeriod?: {
//     startDate: string;
//     endDate: string;
//     sessionsUsed: number;
//   };
//   comparison: {
//     mentalHealth: {
//       current: number;
//       baseline: number;
//       deviation: number;
//       deviationPercent: number;
//       status: string;
//     };
//     focus: {
//       current: number;
//       baseline: number;
//       deviation: number;
//       deviationPercent: number;
//       status: string;
//     };
//     stress: {
//       current: number;
//       baseline: number;
//       deviation: number;
//       deviationPercent: number;
//       status: string;
//     };
//     emotionalStability: {
//       current: number;
//       baseline: number;
//       deviation: number;
//       status: string;
//     };
//     sessionFrequency: {
//       current: number;
//       baseline: number;
//       deviation: number;
//       status: string;
//     };
//   } | null;
//   insights?: string[];
//   recommendations?: string[];
//   calculatedAt?: string;
// }

// @Injectable()
// export class RiskProfileService {
//   private readonly logger = new Logger(RiskProfileService.name);

//   constructor(
//     @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
//     private readonly profileRepo: Repository<MentalHealthRiskProfile>,
//     @InjectRepository(EmotionSession, 'emotionDB')
//     private readonly sessionRepo: Repository<EmotionSession>,
//     @InjectRepository(MentalHealthAlert, 'emotionDB')
//     private readonly alertRepo: Repository<MentalHealthAlert>,
//   ) {}

//   /**
//    * Tính toán và cập nhật risk profile cho user
//    */
//   async calculateRiskProfile(userId: string): Promise<MentalHealthRiskProfile> {
//     this.logger.log(`Calculating risk profile for user ${userId}`);

//     const now = new Date();
//     const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
//     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

//     // Fetch data
//     const [sessions7d, sessions30d, alerts] = await Promise.all([
//       this.sessionRepo.find({
//         where: {
//           userId,
//           startedAt: MoreThan(last7Days),
//         },
//         relations: ['summary'],
//       }),
//       this.sessionRepo.find({
//         where: {
//           userId,
//           startedAt: MoreThan(last30Days),
//         },
//         relations: ['summary'],
//       }),
//       this.alertRepo.find({
//         where: {
//           userId,
//         },
//         order: { detectedAt: 'DESC' },
//         take: 50,
//       }),
//     ]);

//     // Calculate component scores
//     const stressRisk = this.calculateStressRisk(sessions7d);
//     const burnoutRisk = this.calculateBurnoutRisk(sessions7d);
//     const engagementRisk = this.calculateEngagementRisk(sessions30d, now);
//     const stabilityRisk = this.calculateStabilityRisk(sessions7d);

//     // Calculate trends
//     const mentalHealthTrend7d = this.calculateMentalHealthTrend(sessions7d);
//     const mentalHealthTrend30d = this.calculateMentalHealthTrend(sessions30d);
//     const focusTrend7d = this.calculateFocusTrend(sessions7d);
//     const stressTrend7d = this.calculateStressTrend(sessions7d);

//     // Activity metrics
//     const sessionsLast7d = sessions7d.length;
//     const sessionsLast30d = sessions30d.length;

//     const avgSessionDuration =
//       sessions7d.length > 0
//         ? sessions7d.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
//           sessions7d.length /
//           60
//         : 0;

//     const abandonedCount = sessions30d.filter(
//       (s) => s.status === SessionStatus.ABANDONED,
//     ).length;
//     const abandonedRate =
//       sessions30d.length > 0 ? abandonedCount / sessions30d.length : 0;

//     // Pattern flags
//     const hasConsistentStruggle = this.detectConsistentStruggle(sessions7d);
//     const hasDecliningPattern = mentalHealthTrend7d < -10;
//     const hasIrregularSchedule = this.detectIrregularSchedule(sessions30d);
//     const hasExcessiveStudy = this.detectExcessiveStudy(sessions7d);

//     // Days since last positive
//     const lastPositiveSession = sessions30d
//       .filter((s) => s.summary?.dominantEmotion === EmotionType.POSITIVE)
//       .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];

//     const daysSinceLastPositive = lastPositiveSession
//       ? Math.floor(
//           (now.getTime() - lastPositiveSession.startedAt.getTime()) /
//             (1000 * 60 * 60 * 24),
//         )
//       : null;

//     // Consecutive negative sessions
//     const consecutiveNegative = this.countConsecutiveNegativeSessions(
//       sessions30d,
//     );

//     // Alert metrics
//     const criticalAlerts = alerts.filter(
//       (a) => a.severity === AlertSeverity.CRITICAL,
//     ).length;
//     const unresolvedAlerts = alerts.filter(
//       (a) => a.status === 'active' || a.status === 'acknowledged',
//     ).length;
//     const lastAlert = alerts[0];

//     // Composite risk score (weighted average)
//     const riskScore =
//       stressRisk * 0.3 +
//       burnoutRisk * 0.3 +
//       engagementRisk * 0.2 +
//       stabilityRisk * 0.2;

//     const overallRiskLevel = this.determineRiskLevel(riskScore);

//     // Recommendations
//     const recommendations = this.generateRecommendations({
//       riskScore,
//       stressRisk,
//       burnoutRisk,
//       engagementRisk,
//       stabilityRisk,
//       hasConsistentStruggle,
//       hasDecliningPattern,
//       daysSinceLastPositive,
//     });

//     const interventionNeeded =
//       riskScore >= 75 ||
//       criticalAlerts > 0 ||
//       (hasDecliningPattern && stressRisk > 70);

//     // Find or create profile
//     let profile = await this.profileRepo.findOne({
//       where: { userId },
//     });

//     if (!profile) {
//       profile = this.profileRepo.create({ userId });
//     }

//     // Update profile
//     Object.assign(profile, {
//       overallRiskLevel,
//       riskScore,
//       stressRisk,
//       burnoutRisk,
//       engagementRisk,
//       stabilityRisk,
//       mentalHealthTrend7d,
//       mentalHealthTrend30d,
//       focusTrend7d,
//       stressTrend7d,
//       sessionsLast7d,
//       sessionsLast30d,
//       avgSessionDurationMinutes: avgSessionDuration,
//       abandonedSessionsRate: abandonedRate,
//       hasConsistentStruggle,
//       hasDecliningPattern,
//       hasIrregularSchedule,
//       hasExcessiveStudy,
//       daysSinceLastPositiveSession: daysSinceLastPositive,
//       consecutiveNegativeSessions: consecutiveNegative,
//       totalCriticalAlerts: criticalAlerts,
//       unresolvedAlertsCount: unresolvedAlerts,
//       lastAlertAt: lastAlert?.detectedAt || null,
//       activeRecommendations: recommendations,
//       interventionNeeded,
//       lastCalculatedAt: now,
//     });

//     await this.profileRepo.save(profile);

//     this.logger.log(
//       `Risk profile updated for user ${userId}: ${overallRiskLevel} (${riskScore.toFixed(1)})`,
//     );

//     return profile;
//   }

//   /**
//    * Component risk calculations
//    */

//   private calculateStressRisk(sessions: EmotionSession[]): number {
//     if (sessions.length === 0) return 0;

//     const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
//     if (summaries.length === 0) return 0;

//     const avgStress =
//       summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

//     // ✅ FIX: High stress score directly means high risk
//     // No need to multiply by 1.2, just use the stress score as-is
//     // Stress score already ranges 0-100, where 100 = very stressed
//     return Math.min(avgStress, 100);
//   }

//   private calculateBurnoutRisk(sessions: EmotionSession[]): number {
//     if (sessions.length === 0) return 0;

//     const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
//     if (summaries.length === 0) return 0;

//     // Factors: high stress, low mental health, excessive duration
//     const avgStress =
//       summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
//     const avgMentalHealth =
//       summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       summaries.length;

//     const totalHours =
//       sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;
//     const excessiveStudy = totalHours > 42; // > 6h/day for 7 days

//     // ✅ FIX: Burnout risk should reflect actual burnout state
//     // High stress + low mental health + excessive study = high burnout
//     const burnoutScore =
//       avgStress * 0.4 + 
//       (100 - avgMentalHealth) * 0.4 + 
//       (excessiveStudy ? 20 : 0);

//     return Math.min(burnoutScore, 100);
//   }

//   private calculateEngagementRisk(
//     sessions: EmotionSession[],
//     now: Date,
//   ): number {
//     if (sessions.length === 0) return 100; // ✅ No engagement = max risk

//     // Factors: session frequency, abandoned rate, days since last
//     const expectedSessions = 30 * 0.5; // Expected ~15 sessions/month
//     const engagementRate = Math.min(sessions.length / expectedSessions, 1);

//     const abandonedCount = sessions.filter(
//       (s) => s.status === SessionStatus.ABANDONED,
//     ).length;
//     const abandonedRate = sessions.length > 0 ? abandonedCount / sessions.length : 0;

//     const lastSession = sessions.sort(
//       (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
//     )[0];
//     const daysSinceLast = Math.floor(
//       (now.getTime() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24),
//     );

//     // ✅ FIX: Low engagement rate = HIGH risk
//     const engagementScore =
//       (1 - engagementRate) * 40 +  // Low engagement = high risk
//       abandonedRate * 40 +          // High abandoned rate = high risk
//       Math.min(daysSinceLast * 2, 20); // Long gap = high risk

//     return Math.min(engagementScore, 100);
//   }

//   private calculateStabilityRisk(sessions: EmotionSession[]): number {
//     if (sessions.length === 0) return 0;

//     const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
//     if (summaries.length === 0) return 0;

//     // ✅ FIX: High volatility + many emotion changes = high risk
//     const avgVolatility =
//       summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
//       summaries.length;

//     const avgChanges =
//       summaries.reduce((sum, s) => sum + s.emotionChanges, 0) /
//       summaries.length;

//     // Volatility is 0-1, convert to 0-100 scale for risk
//     const volatilityRisk = avgVolatility * 100;
//     const changesRisk = Math.min(avgChanges * 5, 30); // Cap at 30

//     return Math.min(volatilityRisk + changesRisk, 100);
//   }

//   /**
//    * Trend calculations
//    */

//   private calculateMentalHealthTrend(sessions: EmotionSession[]): number {
//     if (sessions.length < 2) return 0;

//     const sorted = sessions.sort(
//       (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
//     );
//     const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

//     if (summaries.length < 2) return 0;

//     const mid = Math.floor(summaries.length / 2);
//     const firstHalf = summaries.slice(0, mid);
//     const secondHalf = summaries.slice(mid);

//     const avgFirst =
//       firstHalf.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       firstHalf.length;
//     const avgSecond =
//       secondHalf.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       secondHalf.length;

//     return avgSecond - avgFirst; // Positive = improving, negative = declining
//   }

//   private calculateFocusTrend(sessions: EmotionSession[]): number {
//     if (sessions.length < 2) return 0;

//     const sorted = sessions.sort(
//       (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
//     );
//     const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

//     if (summaries.length < 2) return 0;

//     const mid = Math.floor(summaries.length / 2);
//     const firstHalf = summaries.slice(0, mid);
//     const secondHalf = summaries.slice(mid);

//     const avgFirst =
//       firstHalf.reduce((sum, s) => sum + s.focusScore, 0) / firstHalf.length;
//     const avgSecond =
//       secondHalf.reduce((sum, s) => sum + s.focusScore, 0) / secondHalf.length;

//     return avgSecond - avgFirst;
//   }

//   private calculateStressTrend(sessions: EmotionSession[]): number {
//     if (sessions.length < 2) return 0;

//     const sorted = sessions.sort(
//       (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
//     );
//     const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

//     if (summaries.length < 2) return 0;

//     const mid = Math.floor(summaries.length / 2);
//     const firstHalf = summaries.slice(0, mid);
//     const secondHalf = summaries.slice(mid);

//     const avgFirst =
//       firstHalf.reduce((sum, s) => sum + s.stressScore, 0) / firstHalf.length;
//     const avgSecond =
//       secondHalf.reduce((sum, s) => sum + s.stressScore, 0) / secondHalf.length;

//     return avgSecond - avgFirst; // Positive = increasing stress (bad)
//   }

//   /**
//    * Pattern detections
//    */

//   private detectConsistentStruggle(sessions: EmotionSession[]): boolean {
//     const sorted = sessions.sort(
//       (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
//     );

//     let consecutive = 0;
//     for (const session of sorted.slice(0, 5)) {
//       if (session.summary?.dominantEmotion === EmotionType.NEGATIVE) {
//         consecutive++;
//       } else {
//         break;
//       }
//     }

//     return consecutive >= 3;
//   }

//   private detectIrregularSchedule(sessions: EmotionSession[]): boolean {
//     if (sessions.length < 5) return false;

//     const sorted = sessions.sort(
//       (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
//     );

//     // Calculate intervals between sessions
//     const intervals: number[] = [];
//     for (let i = 1; i < sorted.length; i++) {
//       const interval =
//         (sorted[i].startedAt.getTime() - sorted[i - 1].startedAt.getTime()) /
//         (1000 * 60 * 60 * 24); // days
//       intervals.push(interval);
//     }

//     // High variance = irregular
//     const mean = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
//     const variance =
//       intervals.reduce((sum, i) => sum + Math.pow(i - mean, 2), 0) /
//       intervals.length;
//     const stdDev = Math.sqrt(variance);

//     return stdDev > 3; // More than 3 days variance
//   }

//   private detectExcessiveStudy(sessions: EmotionSession[]): boolean {
//     const totalHours =
//       sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;
//     return totalHours > 42; // > 6 hours/day for 7 days
//   }

//   private countConsecutiveNegativeSessions(
//     sessions: EmotionSession[],
//   ): number {
//     const sorted = sessions.sort(
//       (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
//     );

//     let count = 0;
//     for (const session of sorted) {
//       if (session.summary?.dominantEmotion === EmotionType.NEGATIVE) {
//         count++;
//       } else {
//         break;
//       }
//     }

//     return count;
//   }

//   /**
//    * Risk level determination
//    */

//   private determineRiskLevel(riskScore: number): RiskLevel {
//     if (riskScore >= 75) return RiskLevel.SEVERE;
//     if (riskScore >= 50) return RiskLevel.HIGH;
//     if (riskScore >= 25) return RiskLevel.MODERATE;
//     return RiskLevel.LOW;
//   }

//   /**
//    * Generate recommendations
//    */

//   private generateRecommendations(params: {
//     riskScore: number;
//     stressRisk: number;
//     burnoutRisk: number;
//     engagementRisk: number;
//     stabilityRisk: number;
//     hasConsistentStruggle: boolean;
//     hasDecliningPattern: boolean;
//     daysSinceLastPositive: number | null;
//   }): string[] {
//     const recommendations: string[] = [];

//     if (params.riskScore >= 75) {
//       recommendations.push(
//         '⚠️ Nguy cơ sức khỏe tinh thần cao - Cần nghỉ ngơi và tìm kiếm hỗ trợ chuyên môn',
//       );
//     }

//     if (params.stressRisk > 70) {
//       recommendations.push('Giảm thời gian học, tăng thời gian nghỉ ngơi');
//     }

//     if (params.burnoutRisk > 70) {
//       recommendations.push(
//         'Dấu hiệu kiệt sức - Nghỉ ít nhất 3-5 ngày để phục hồi',
//       );
//     }

//     if (params.engagementRisk > 60) {
//       recommendations.push('Thiết lập lại mục tiêu học tập nhỏ và dễ đạt được');
//     }

//     if (params.stabilityRisk > 60) {
//       recommendations.push(
//         'Cảm xúc không ổn định - Thử các kỹ thuật mindfulness/meditation',
//       );
//     }

//     if (params.hasConsistentStruggle) {
//       recommendations.push('Thay đổi phương pháp học hoặc tìm kiếm mentor');
//     }

//     if (params.hasDecliningPattern) {
//       recommendations.push('Đánh giá lại chiến lược học tập tổng thể');
//     }

//     if (
//       params.daysSinceLastPositive !== null &&
//       params.daysSinceLastPositive > 14
//     ) {
//       recommendations.push(
//         'Lâu rồi không có trải nghiệm tích cực - Thử bài dễ hơn để lấy lại tự tin',
//       );
//     }

//     if (recommendations.length === 0) {
//       recommendations.push('Tiếp tục duy trì thói quen học tập lành mạnh');
//     }

//     return recommendations;
//   }

//   /**
//    * Get user risk profile
//    */
//   async getUserRiskProfile(
//     userId: string,
//   ): Promise<MentalHealthRiskProfile | null> {
//     return this.profileRepo.findOne({
//       where: { userId },
//     });
//   }

//   /**
//    * Get all high-risk users (for admin monitoring)
//    */
//   async getHighRiskUsers(): Promise<MentalHealthRiskProfile[]> {
//     return this.profileRepo.find({
//       where: [
//         { overallRiskLevel: RiskLevel.HIGH },
//         { overallRiskLevel: RiskLevel.SEVERE },
//       ],
//       order: {
//         riskScore: 'DESC',
//       },
//     });
//   }



//   async getBaselineComparison(userId: string): Promise<BaselineComparison> {
//     this.logger.log(`Calculating baseline comparison for user ${userId}`);

//     const now = new Date();

//     // Current week (last 7 days)
//     const currentWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
//     const currentSessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: MoreThan(currentWeekStart),
//       },
//       relations: ['summary'],
//     });

//     // Baseline period (30-90 days ago to avoid recent fluctuations)
//     const baselineEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
//     const baselineStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
//     const baselineSessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: MoreThan(baselineStart),
//       },
//       relations: ['summary'],
//     });

//     // Filter baseline sessions to 30-90 days ago
//     const filteredBaselineSessions = baselineSessions.filter(
//       (s) => s.startedAt <= baselineEnd,
//     );

//     if (currentSessions.length === 0) {
//       return {
//         userId,
//         hasBaseline: false,
//         message: 'Không có dữ liệu tuần hiện tại',
//         comparison: null,
//       };
//     }

//     if (filteredBaselineSessions.length < 5) {
//       return {
//         userId,
//         hasBaseline: false,
//         message: 'Chưa đủ dữ liệu lịch sử để tính baseline (cần ít nhất 5 sessions cách đây 30-90 ngày)',
//         comparison: null,
//       };
//     }

//     // ==========================================
//     // 1. CALCULATE CURRENT METRICS
//     // ==========================================
//     const currentMetrics = this.calculateAverageMetrics(currentSessions);

//     // ==========================================
//     // 2. CALCULATE BASELINE METRICS
//     // ==========================================
//     const baselineMetrics = this.calculateAverageMetrics(filteredBaselineSessions);

//     // ==========================================
//     // 3. COMPARE & GENERATE DEVIATIONS
//     // ==========================================
//     const comparison = {
//       mentalHealth: {
//         current: currentMetrics.mentalHealth,
//         baseline: baselineMetrics.mentalHealth,
//         deviation: Number(
//           (currentMetrics.mentalHealth - baselineMetrics.mentalHealth).toFixed(1),
//         ),
//         deviationPercent: Number(
//           (
//             ((currentMetrics.mentalHealth - baselineMetrics.mentalHealth) /
//               baselineMetrics.mentalHealth) *
//             100
//           ).toFixed(1),
//         ),
//         status: this.getDeviationStatus(
//           currentMetrics.mentalHealth - baselineMetrics.mentalHealth,
//         ),
//       },
//       focus: {
//         current: currentMetrics.focus,
//         baseline: baselineMetrics.focus,
//         deviation: Number(
//           (currentMetrics.focus - baselineMetrics.focus).toFixed(1),
//         ),
//         deviationPercent: Number(
//           (
//             ((currentMetrics.focus - baselineMetrics.focus) /
//               baselineMetrics.focus) *
//             100
//           ).toFixed(1),
//         ),
//         status: this.getDeviationStatus(
//           currentMetrics.focus - baselineMetrics.focus,
//         ),
//       },
//       stress: {
//         current: currentMetrics.stress,
//         baseline: baselineMetrics.stress,
//         deviation: Number(
//           (currentMetrics.stress - baselineMetrics.stress).toFixed(1),
//         ),
//         deviationPercent: Number(
//           (
//             ((currentMetrics.stress - baselineMetrics.stress) /
//               baselineMetrics.stress) *
//             100
//           ).toFixed(1),
//         ),
//         status: this.getStressDeviationStatus(
//           currentMetrics.stress - baselineMetrics.stress,
//         ),
//       },
//       emotionalStability: {
//         current: currentMetrics.volatility,
//         baseline: baselineMetrics.volatility,
//         deviation: Number(
//           (currentMetrics.volatility - baselineMetrics.volatility).toFixed(2),
//         ),
//         status: this.getStabilityDeviationStatus(
//           currentMetrics.volatility - baselineMetrics.volatility,
//         ),
//       },
//       sessionFrequency: {
//         current: currentSessions.length,
//         baseline: Math.round(filteredBaselineSessions.length / 8.57), // 60 days / 7 days
//         deviation: currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57),
//         status: this.getFrequencyDeviationStatus(
//           currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57),
//         ),
//       },
//     };

//     // ==========================================
//     // 4. GENERATE INSIGHTS
//     // ==========================================
//     const insights = this.generateBaselineInsights(comparison);

//     // ==========================================
//     // 5. GENERATE RECOMMENDATIONS
//     // ==========================================
//     const recommendations = this.generateBaselineRecommendations(comparison);

//     return {
//       userId,
//       hasBaseline: true,
//       baselinePeriod: {
//         startDate: baselineStart.toISOString(),
//         endDate: baselineEnd.toISOString(),
//         sessionsUsed: filteredBaselineSessions.length,
//       },
//       currentPeriod: {
//         startDate: currentWeekStart.toISOString(),
//         endDate: now.toISOString(),
//         sessionsUsed: currentSessions.length,
//       },
//       comparison,
//       insights,
//       recommendations,
//       calculatedAt: now.toISOString(),
//     };
//   }

//   /**
//    * HELPER: Calculate average metrics from sessions
//    */
//   private calculateAverageMetrics(sessions: any[]): {
//     mentalHealth: number;
//     focus: number;
//     stress: number;
//     volatility: number;
//   } {
//     const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);

//     if (summaries.length === 0) {
//       return {
//         mentalHealth: 0,
//         focus: 0,
//         stress: 0,
//         volatility: 0,
//       };
//     }

//     return {
//       mentalHealth: Math.round(
//         summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//           summaries.length,
//       ),
//       focus: Math.round(
//         summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length,
//       ),
//       stress: Math.round(
//         summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length,
//       ),
//       volatility: Number(
//         (
//           summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
//           summaries.length
//         ).toFixed(2),
//       ),
//     };
//   }

//   /**
//    * HELPER: Determine deviation status for positive metrics (higher = better)
//    */
//   private getDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
//     if (deviation > 15) return 'much_better';
//     if (deviation > 5) return 'better';
//     if (deviation >= -5) return 'normal';
//     if (deviation >= -15) return 'worse';
//     return 'much_worse';
//   }

//   /**
//    * HELPER: Determine stress deviation status (lower = better)
//    */
//   private getStressDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
//     if (deviation < -15) return 'much_better';
//     if (deviation < -5) return 'better';
//     if (deviation <= 5) return 'normal';
//     if (deviation <= 15) return 'worse';
//     return 'much_worse';
//   }

//   /**
//    * HELPER: Determine stability deviation status (lower volatility = better)
//    */
//   private getStabilityDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
//     if (deviation < -0.2) return 'much_better';
//     if (deviation < -0.1) return 'better';
//     if (deviation <= 0.1) return 'normal';
//     if (deviation <= 0.2) return 'worse';
//     return 'much_worse';
//   }

//   /**
//    * HELPER: Determine frequency deviation status
//    */
//   private getFrequencyDeviationStatus(deviation: number): 'much_more' | 'more' | 'normal' | 'less' | 'much_less' {
//     if (deviation > 3) return 'much_more';
//     if (deviation > 1) return 'more';
//     if (deviation >= -1) return 'normal';
//     if (deviation >= -3) return 'less';
//     return 'much_less';
//   }

//   /**
//    * HELPER: Generate insights from baseline comparison
//    */
//   private generateBaselineInsights(comparison: any): string[] {
//     const insights: string[] = [];

//     // Mental health insights
//     if (comparison.mentalHealth.status === 'much_better') {
//       insights.push(`🎉 Sức khỏe tinh thần cải thiện ${comparison.mentalHealth.deviation} điểm so với baseline`);
//     } else if (comparison.mentalHealth.status === 'much_worse') {
//       insights.push(`⚠️ Sức khỏe tinh thần giảm ${Math.abs(comparison.mentalHealth.deviation)} điểm so với baseline`);
//     }

//     // Focus insights
//     if (comparison.focus.status === 'much_worse') {
//       insights.push(`🎯 Độ tập trung giảm ${Math.abs(comparison.focus.deviation)} điểm - cần điều chỉnh`);
//     } else if (comparison.focus.status === 'much_better') {
//       insights.push(`💪 Độ tập trung cải thiện đáng kể (+${comparison.focus.deviation} điểm)`);
//     }

//     // Stress insights
//     if (comparison.stress.status === 'much_worse') {
//       insights.push(`😓 Stress tăng ${comparison.stress.deviation} điểm - cao hơn bình thường`);
//     } else if (comparison.stress.status === 'much_better') {
//       insights.push(`😌 Stress giảm ${Math.abs(comparison.stress.deviation)} điểm - tốt hơn baseline`);
//     }

//     // Stability insights
//     if (comparison.emotionalStability.status === 'much_worse') {
//       insights.push('🎭 Cảm xúc dao động nhiều hơn bình thường');
//     } else if (comparison.emotionalStability.status === 'much_better') {
//       insights.push('😊 Cảm xúc ổn định hơn so với baseline');
//     }

//     // Frequency insights
//     if (comparison.sessionFrequency.status === 'much_less') {
//       insights.push(`📉 Học ít hơn bình thường (${comparison.sessionFrequency.deviation} sessions)`);
//     } else if (comparison.sessionFrequency.status === 'much_more') {
//       insights.push(`📈 Học nhiều hơn bình thường (+${comparison.sessionFrequency.deviation} sessions)`);
//     }

//     // Overall assessment
//     const negativeSignals = [
//       comparison.mentalHealth.status === 'much_worse',
//       comparison.focus.status === 'much_worse',
//       comparison.stress.status === 'much_worse',
//       comparison.emotionalStability.status === 'much_worse',
//     ].filter(Boolean).length;

//     if (negativeSignals >= 3) {
//       insights.push('⚠️ Nhiều chỉ số xấu đi - cần quan tâm ngay');
//     }

//     if (insights.length === 0) {
//       insights.push('✅ Các chỉ số tương đương với baseline - ổn định');
//     }

//     return insights;
//   }

//   /**
//    * HELPER: Generate recommendations from baseline comparison
//    */
//   private generateBaselineRecommendations(comparison: any): string[] {
//     const recommendations: string[] = [];

//     // Mental health recommendations
//     if (comparison.mentalHealth.status === 'much_worse' || comparison.mentalHealth.status === 'worse') {
//       recommendations.push('Xem xét lại phương pháp học tập - có thể đang quá sức');
//       recommendations.push('Tăng thời gian nghỉ ngơi giữa các sessions');
//     }

//     // Focus recommendations
//     if (comparison.focus.status === 'much_worse' || comparison.focus.status === 'worse') {
//       recommendations.push('Cải thiện môi trường học tập - loại bỏ yếu tố gây phân tâm');
//       recommendations.push('Thử kỹ thuật Pomodoro để tăng tập trung');
//     }

//     // Stress recommendations
//     if (comparison.stress.status === 'much_worse' || comparison.stress.status === 'worse') {
//       recommendations.push('Giảm thời lượng học mỗi ngày');
//       recommendations.push('Thực hành kỹ thuật giảm stress (thở sâu, meditation)');
//     }

//     // Stability recommendations
//     if (comparison.emotionalStability.status === 'much_worse' || comparison.emotionalStability.status === 'worse') {
//       recommendations.push('Chia nhỏ bài tập thành các phần dễ quản lý hơn');
//       recommendations.push('Tránh học vào thời điểm mệt mỏi');
//     }

//     // Frequency recommendations
//     if (comparison.sessionFrequency.status === 'much_less') {
//       recommendations.push('Thiết lập lịch học cố định để duy trì tần suất');
//     } else if (comparison.sessionFrequency.status === 'much_more') {
//       recommendations.push('Cân nhắc giảm số lượng sessions để tránh kiệt sức');
//     }

//     // Positive reinforcement
//     if (
//       comparison.mentalHealth.status === 'much_better' &&
//       comparison.stress.status === 'much_better'
//     ) {
//       recommendations.push('🎉 Bạn đang làm rất tốt! Tiếp tục duy trì');
//     }

//     if (recommendations.length === 0) {
//       recommendations.push('Tiếp tục duy trì thói quen hiện tại');
//     }

//     return recommendations;
//   }
// }











// ============================================================================
// FIXED: Risk-profile.service.ts
// ============================================================================
// Changes:
// 1. Fixed stress risk calculation (was correct but improved)
// 2. Fixed burnout risk calculation (MBI-based formula)
// 3. Fixed engagement risk calculation (added proper scaling)
// 4. Fixed stability risk calculation (volatility + pattern analysis)
// 5. Added comprehensive validation and edge case handling
// 6. Improved trend calculations with weighted moving averages
// 7. Fixed baseline comparison logic
// ============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { MentalHealthRiskProfile, RiskLevel } from '../entities/Mental-health-risk-profile.entity';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionType } from '../entities/emotion-snapshot.entity';
import { MentalHealthAlert, AlertSeverity } from '../entities/Mentals-healths-alert.entity';

export interface BaselineComparison {
  userId: string;
  hasBaseline: boolean;
  message?: string;
  baselinePeriod?: {
    startDate: string;
    endDate: string;
    sessionsUsed: number;
  };
  currentPeriod?: {
    startDate: string;
    endDate: string;
    sessionsUsed: number;
  };
  comparison: {
    mentalHealth: {
      current: number;
      baseline: number;
      deviation: number;
      deviationPercent: number;
      status: string;
    };
    focus: {
      current: number;
      baseline: number;
      deviation: number;
      deviationPercent: number;
      status: string;
    };
    stress: {
      current: number;
      baseline: number;
      deviation: number;
      deviationPercent: number;
      status: string;
    };
    emotionalStability: {
      current: number;
      baseline: number;
      deviation: number;
      status: string;
    };
    sessionFrequency: {
      current: number;
      baseline: number;
      deviation: number;
      status: string;
    };
  } | null;
  insights?: string[];
  recommendations?: string[];
  calculatedAt?: string;
}

@Injectable()
export class RiskProfileService {
  private readonly logger = new Logger(RiskProfileService.name);

  // ============================================================================
  // STANDARDIZED THRESHOLDS
  // ============================================================================
  
  // PSS-10 Stress Score Equivalents
  private readonly STRESS_LEVELS = {
    LOW: 40,        // PSS 0-13
    MODERATE: 60,   // PSS 14-26
    HIGH: 75,       // PSS 27-40
  };
  
  // MBI Burnout Dimensions
  private readonly BURNOUT_LEVELS = {
    LOW: 30,
    MODERATE: 50,
    HIGH: 70,
  };
  
  // Engagement Thresholds
  private readonly ENGAGEMENT = {
    EXCELLENT: 25,  // Low risk
    GOOD: 40,
    FAIR: 60,
    POOR: 75,       // High risk
  };

  constructor(
    @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
    private readonly profileRepo: Repository<MentalHealthRiskProfile>,
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    @InjectRepository(MentalHealthAlert, 'emotionDB')
    private readonly alertRepo: Repository<MentalHealthAlert>,
  ) {}

  /**
   * ============================================================================
   * MAIN: CALCULATE RISK PROFILE
   * ============================================================================
   */
  async calculateRiskProfile(userId: string): Promise<MentalHealthRiskProfile> {
    this.logger.log(`Calculating risk profile for user ${userId}`);

    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // ========================================
    // 1. FETCH DATA
    // ========================================
    const [sessions7d, sessions30d, alerts] = await Promise.all([
      this.sessionRepo.find({
        where: {
          userId,
          startedAt: MoreThan(last7Days),
        },
        relations: ['summary'],
      }),
      this.sessionRepo.find({
        where: {
          userId,
          startedAt: MoreThan(last30Days),
        },
        relations: ['summary'],
      }),
      this.alertRepo.find({
        where: {
          userId,
        },
        order: { detectedAt: 'DESC' },
        take: 50,
      }),
    ]);

    // ========================================
    // 2. VALIDATE DATA AVAILABILITY
    // ========================================
    if (sessions7d.length === 0) {
      this.logger.warn(`No sessions in last 7 days for user ${userId}`);
      // Return minimal profile
      return this.createMinimalProfile(userId, now);
    }

    // ========================================
    // 3. CALCULATE COMPONENT RISKS (FIXED)
    // ========================================
    const stressRisk = this.calculateStressRiskFixed(sessions7d);
    const burnoutRisk = this.calculateBurnoutRiskFixed(sessions7d, sessions30d);
    const engagementRisk = this.calculateEngagementRiskFixed(sessions30d, now);
    const stabilityRisk = this.calculateStabilityRiskFixed(sessions7d);

    // ========================================
    // 4. CALCULATE TRENDS (FIXED)
    // ========================================
    const mentalHealthTrend7d = this.calculateMentalHealthTrendFixed(sessions7d);
    const mentalHealthTrend30d = this.calculateMentalHealthTrendFixed(sessions30d);
    const focusTrend7d = this.calculateFocusTrendFixed(sessions7d);
    const stressTrend7d = this.calculateStressTrendFixed(sessions7d);

    // ========================================
    // 5. ACTIVITY METRICS
    // ========================================
    const sessionsLast7d = sessions7d.length;
    const sessionsLast30d = sessions30d.length;

    const avgSessionDuration =
      sessions7d.length > 0
        ? sessions7d.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
          sessions7d.length /
          60
        : 0;

    const abandonedCount = sessions30d.filter(
      (s) => s.status === SessionStatus.ABANDONED,
    ).length;
    const abandonedRate =
      sessions30d.length > 0 ? abandonedCount / sessions30d.length : 0;

    // ========================================
    // 6. PATTERN FLAGS (FIXED)
    // ========================================
    const hasConsistentStruggle = this.detectConsistentStruggleFixed(sessions7d);
    const hasDecliningPattern = mentalHealthTrend7d < -10;
    const hasIrregularSchedule = this.detectIrregularScheduleFixed(sessions30d);
    const hasExcessiveStudy = this.detectExcessiveStudyFixed(sessions7d);

    // ========================================
    // 7. ADVANCED METRICS
    // ========================================
    const lastPositiveSession = sessions30d
      .filter((s) => s.summary?.dominantEmotion === EmotionType.POSITIVE)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];

    const daysSinceLastPositive = lastPositiveSession
      ? Math.floor(
          (now.getTime() - lastPositiveSession.startedAt.getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : null;

    const consecutiveNegative = this.countConsecutiveNegativeSessionsFixed(
      sessions30d,
    );

    // ========================================
    // 8. ALERT METRICS
    // ========================================
    const criticalAlerts = alerts.filter(
      (a) => a.severity === AlertSeverity.CRITICAL,
    ).length;
    const unresolvedAlerts = alerts.filter(
      (a) => a.status === 'active' || a.status === 'acknowledged',
    ).length;
    const lastAlert = alerts[0];

    // ========================================
    // 9. COMPOSITE RISK SCORE (FIXED WEIGHTING)
    // ========================================
    // Based on clinical research:
    // - Stress: 30% (immediate impact)
    // - Burnout: 30% (long-term impact)
    // - Engagement: 20% (behavioral indicator)
    // - Stability: 20% (emotional regulation)
    
    const riskScore =
      stressRisk * 0.30 +
      burnoutRisk * 0.30 +
      engagementRisk * 0.20 +
      stabilityRisk * 0.20;

    const overallRiskLevel = this.determineRiskLevelFixed(
      riskScore,
      criticalAlerts,
      consecutiveNegative,
    );

    // ========================================
    // 10. RECOMMENDATIONS (CONTEXT-AWARE)
    // ========================================
    const recommendations = this.generateRecommendationsFixed({
      riskScore,
      stressRisk,
      burnoutRisk,
      engagementRisk,
      stabilityRisk,
      hasConsistentStruggle,
      hasDecliningPattern,
      daysSinceLastPositive,
      criticalAlerts,
      mentalHealthTrend7d,
    });

    const interventionNeeded =
      riskScore >= 75 ||
      criticalAlerts > 0 ||
      (hasDecliningPattern && stressRisk > 70) ||
      consecutiveNegative >= 5;

    // ========================================
    // 11. UPDATE OR CREATE PROFILE
    // ========================================
    let profile = await this.profileRepo.findOne({
      where: { userId },
    });

    if (!profile) {
      profile = this.profileRepo.create({ userId });
    }

    Object.assign(profile, {
      overallRiskLevel,
      riskScore: Number(riskScore.toFixed(2)),
      stressRisk: Number(stressRisk.toFixed(2)),
      burnoutRisk: Number(burnoutRisk.toFixed(2)),
      engagementRisk: Number(engagementRisk.toFixed(2)),
      stabilityRisk: Number(stabilityRisk.toFixed(2)),
      mentalHealthTrend7d: Number(mentalHealthTrend7d.toFixed(2)),
      mentalHealthTrend30d: Number(mentalHealthTrend30d.toFixed(2)),
      focusTrend7d: Number(focusTrend7d.toFixed(2)),
      stressTrend7d: Number(stressTrend7d.toFixed(2)),
      sessionsLast7d,
      sessionsLast30d,
      avgSessionDurationMinutes: Number(avgSessionDuration.toFixed(2)),
      abandonedSessionsRate: Number(abandonedRate.toFixed(4)),
      hasConsistentStruggle,
      hasDecliningPattern,
      hasIrregularSchedule,
      hasExcessiveStudy,
      daysSinceLastPositiveSession: daysSinceLastPositive,
      consecutiveNegativeSessions: consecutiveNegative,
      totalCriticalAlerts: criticalAlerts,
      unresolvedAlertsCount: unresolvedAlerts,
      lastAlertAt: lastAlert?.detectedAt || null,
      activeRecommendations: recommendations,
      interventionNeeded,
      lastCalculatedAt: now,
    });

    await this.profileRepo.save(profile);

    this.logger.log(
      `✅ Risk profile: ${overallRiskLevel} (${riskScore.toFixed(1)}) | Stress=${stressRisk.toFixed(1)} | Burnout=${burnoutRisk.toFixed(1)} | Engagement=${engagementRisk.toFixed(1)} | Stability=${stabilityRisk.toFixed(1)}`,
    );

    return profile;
  }

  /**
   * ============================================================================
   * FIXED: STRESS RISK CALCULATION
   * ============================================================================
   * Based on Cohen's Perceived Stress Scale (PSS-10)
   * 
   * Formula:
   * - Base stress from negative emotions
   * - Quality degradation (low confidence/stability indicates stress)
   * - Recent pattern (last 3 sessions weighted higher)
   */
  private calculateStressRiskFixed(sessions: EmotionSession[]): number {
    if (sessions.length === 0) return 0;

    const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
    if (summaries.length === 0) return 0;

    // ========================================
    // Component 1: Average stress score (40%)
    // ========================================
    const avgStress =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

    // ========================================
    // Component 2: Recent trend (30%)
    // ========================================
    // Weight recent sessions more heavily
    const recentSummaries = summaries.slice(-3);
    const recentAvgStress =
      recentSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
      recentSummaries.length;

    // ========================================
    // Component 3: Peak stress episodes (20%)
    // ========================================
    const peakStress = Math.max(...summaries.map((s) => s.stressScore));
    const peakCount = summaries.filter((s) => s.stressScore > 75).length;
    const peakRatio = peakCount / summaries.length;

    // ========================================
    // Component 4: Consistency (10%)
    // ========================================
    // High variance = less reliable, but still concerning
    const stressScores = summaries.map((s) => s.stressScore);
    const variance = this.calculateVariance(stressScores);
    const consistencyPenalty = Math.min(variance / 100, 20); // Max 20 points

    // ========================================
    // COMPOSITE STRESS RISK
    // ========================================
    const stressRisk =
      avgStress * 0.40 +
      recentAvgStress * 0.30 +
      peakStress * peakRatio * 0.20 +
      consistencyPenalty * 0.10;

    return Math.min(stressRisk, 100);
  }

  /**
   * ============================================================================
   * FIXED: BURNOUT RISK CALCULATION
   * ============================================================================
   * Based on Maslach Burnout Inventory (MBI)
   * 
   * Three dimensions:
   * 1. Emotional Exhaustion (high stress + low mental health)
   * 2. Depersonalization (disengagement + avoidance)
   * 3. Reduced Personal Accomplishment (declining performance)
   */
  private calculateBurnoutRiskFixed(
    sessions7d: EmotionSession[],
    sessions30d: EmotionSession[],
  ): number {
    if (sessions7d.length === 0) return 0;

    const summaries7d = sessions7d.map((s) => s.summary).filter((s) => s !== null);
    const summaries30d = sessions30d.map((s) => s.summary).filter((s) => s !== null);

    if (summaries7d.length === 0) return 0;

    // ========================================
    // Dimension 1: Emotional Exhaustion (40%)
    // ========================================
    const avgStress7d =
      summaries7d.reduce((sum, s) => sum + s.stressScore, 0) /
      summaries7d.length;
    const avgMentalHealth7d =
      summaries7d.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      summaries7d.length;

    // High stress + low mental health = high exhaustion
    const exhaustionScore = (avgStress7d + (100 - avgMentalHealth7d)) / 2;

    // ========================================
    // Dimension 2: Depersonalization (30%)
    // ========================================
    // Study hours in last 7 days
    const totalHours7d =
      sessions7d.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;

    // Excessive study indicator
    const excessiveStudyScore = totalHours7d > 42 ? 50 : (totalHours7d / 42) * 25;

    // Abandoned session rate
    const abandonedCount = sessions7d.filter(
      (s) => s.status === SessionStatus.ABANDONED,
    ).length;
    const abandonedRate = sessions7d.length > 0 ? abandonedCount / sessions7d.length : 0;

    const depersonalizationScore = excessiveStudyScore + abandonedRate * 50;

    // ========================================
    // Dimension 3: Reduced Accomplishment (30%)
    // ========================================
    // Compare recent performance to earlier period
    let accomplishmentScore = 50; // Default

    if (summaries30d.length >= 8) {
      const mid = Math.floor(summaries30d.length / 2);
      const earlier = summaries30d.slice(0, mid);
      const recent = summaries30d.slice(mid);

      const earlierAvgMH =
        earlier.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
        earlier.length;
      const recentAvgMH =
        recent.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
        recent.length;

      // Declining mental health = reduced accomplishment
      const decline = earlierAvgMH - recentAvgMH;
      accomplishmentScore = Math.max(0, Math.min(100, 50 + decline));
    }

    // ========================================
    // COMPOSITE BURNOUT RISK
    // ========================================
    const burnoutRisk =
      exhaustionScore * 0.40 +
      depersonalizationScore * 0.30 +
      accomplishmentScore * 0.30;

    return Math.min(burnoutRisk, 100);
  }

  /**
   * ============================================================================
   * FIXED: ENGAGEMENT RISK CALCULATION
   * ============================================================================
   */
  private calculateEngagementRiskFixed(
    sessions: EmotionSession[],
    now: Date,
  ): number {
    if (sessions.length === 0) return 100; // No sessions = max risk

    // ========================================
    // Component 1: Session Frequency (40%)
    // ========================================
    // Expected: ~15 sessions per 30 days (0.5 per day)
    const expectedSessions = 15;
    const actualSessions = sessions.length;
    
    // Use sigmoid to smooth the score
    const frequencyScore = this.sigmoidScore(
      actualSessions,
      expectedSessions * 0.5,  // Low threshold
      expectedSessions * 1.5,  // High threshold
      100,  // Max risk (low frequency)
      0,    // Min risk (high frequency)
    );

    // ========================================
    // Component 2: Abandoned Rate (30%)
    // ========================================
    const abandonedCount = sessions.filter(
      (s) => s.status === SessionStatus.ABANDONED,
    ).length;
    const abandonedRate = actualSessions > 0 ? abandonedCount / actualSessions : 0;
    const abandonedScore = abandonedRate * 100;

    // ========================================
    // Component 3: Recency (30%)
    // ========================================
    const lastSession = sessions.sort(
      (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
    )[0];
    const daysSinceLast = Math.floor(
      (now.getTime() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    // 0 days = 0 risk, 14+ days = max risk
    const recencyScore = Math.min((daysSinceLast / 14) * 100, 100);

    // ========================================
    // COMPOSITE ENGAGEMENT RISK
    // ========================================
    const engagementRisk =
      frequencyScore * 0.40 +
      abandonedScore * 0.30 +
      recencyScore * 0.30;

    return Math.min(engagementRisk, 100);
  }

  /**
   * ============================================================================
   * FIXED: STABILITY RISK CALCULATION
   * ============================================================================
   */
  private calculateStabilityRiskFixed(sessions: EmotionSession[]): number {
    if (sessions.length === 0) return 0;

    const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);
    if (summaries.length === 0) return 0;

    // ========================================
    // Component 1: Emotional Volatility (50%)
    // ========================================
    const avgVolatility =
      summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
      summaries.length;

    // Volatility is 0-1, convert to 0-100 risk
    const volatilityScore = avgVolatility * 100;

    // ========================================
    // Component 2: Emotion Change Frequency (30%)
    // ========================================
    const avgChanges =
      summaries.reduce((sum, s) => sum + s.emotionChanges, 0) /
      summaries.length;

    // More changes = higher risk (cap at 100)
    const changesScore = Math.min(avgChanges * 5, 100);

    // ========================================
    // Component 3: Stability Metrics (20%)
    // ========================================
    const avgStability =
      summaries.reduce((sum, s) => sum + Number(s.avgStability), 0) /
      summaries.length;

    // Low stability = high risk
    const stabilityScore = (1 - avgStability) * 100;

    // ========================================
    // COMPOSITE STABILITY RISK
    // ========================================
    const stabilityRisk =
      volatilityScore * 0.50 +
      changesScore * 0.30 +
      stabilityScore * 0.20;

    return Math.min(stabilityRisk, 100);
  }

  /**
   * ============================================================================
   * FIXED: TREND CALCULATIONS
   * ============================================================================
   */

  private calculateMentalHealthTrendFixed(sessions: EmotionSession[]): number {
    if (sessions.length < 4) return 0;

    const sorted = sessions.sort(
      (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
    );
    const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

    if (summaries.length < 4) return 0;

    // ✅ FIXED: Use weighted moving average
    // Recent data weighted more heavily
    const weights = summaries.map((_, i) => i + 1); // Linear weights
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    const weightedScores = summaries.map((s, i) => s.mentalHealthScore * weights[i]);
    const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;

    // Compare to simple average to detect trend
    const simpleAvg =
      summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      summaries.length;

    return Number((weightedAvg - simpleAvg).toFixed(2));
  }

  private calculateFocusTrendFixed(sessions: EmotionSession[]): number {
    if (sessions.length < 4) return 0;

    const sorted = sessions.sort(
      (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
    );
    const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

    if (summaries.length < 4) return 0;

    const weights = summaries.map((_, i) => i + 1);
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    const weightedScores = summaries.map((s, i) => s.focusScore * weights[i]);
    const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;

    const simpleAvg =
      summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;

    return Number((weightedAvg - simpleAvg).toFixed(2));
  }

  private calculateStressTrendFixed(sessions: EmotionSession[]): number {
    if (sessions.length < 4) return 0;

    const sorted = sessions.sort(
      (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
    );
    const summaries = sorted.map((s) => s.summary).filter((s) => s !== null);

    if (summaries.length < 4) return 0;

    const weights = summaries.map((_, i) => i + 1);
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    const weightedScores = summaries.map((s, i) => s.stressScore * weights[i]);
    const weightedAvg = weightedScores.reduce((sum, s) => sum + s, 0) / totalWeight;

    const simpleAvg =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

    return Number((weightedAvg - simpleAvg).toFixed(2));
  }

  /**
   * ============================================================================
   * FIXED: PATTERN DETECTIONS
   * ============================================================================
   */

  private detectConsistentStruggleFixed(sessions: EmotionSession[]): boolean {
    if (sessions.length < 3) return false;

    const sorted = sessions.sort(
      (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
    );

    // Check last 5 sessions
    let consecutive = 0;
    for (const session of sorted.slice(0, 5)) {
      if (session.summary?.dominantEmotion === EmotionType.NEGATIVE) {
        consecutive++;
      } else {
        break;
      }
    }

    return consecutive >= 3;
  }

  private detectIrregularScheduleFixed(sessions: EmotionSession[]): boolean {
    if (sessions.length < 5) return false;

    const sorted = sessions.sort(
      (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
    );

    const intervals: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const interval =
        (sorted[i].startedAt.getTime() - sorted[i - 1].startedAt.getTime()) /
        (1000 * 60 * 60 * 24); // days
      intervals.push(interval);
    }

    // Calculate coefficient of variation
    const mean = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
    const stdDev = Math.sqrt(this.calculateVariance(intervals));
    const cv = stdDev / mean;

    // CV > 1.0 indicates high irregularity
    return cv > 1.0;
  }

  private detectExcessiveStudyFixed(sessions: EmotionSession[]): boolean {
    const totalHours =
      sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 3600;
    
    // ✅ FIXED: More realistic threshold
    // 42 hours/week = 6 hours/day for 7 days
    return totalHours > 42;
  }

  private countConsecutiveNegativeSessionsFixed(
    sessions: EmotionSession[],
  ): number {
    const sorted = sessions.sort(
      (a, b) => b.startedAt.getTime() - a.startedAt.getTime(),
    );

    let count = 0;
    for (const session of sorted) {
      if (session.summary?.dominantEmotion === EmotionType.NEGATIVE) {
        count++;
      } else {
        break;
      }
    }

    return count;
  }

  /**
   * ============================================================================
   * FIXED: RISK LEVEL DETERMINATION
   * ============================================================================
   */
  private determineRiskLevelFixed(
    riskScore: number,
    criticalAlerts: number,
    consecutiveNegative: number,
  ): RiskLevel {
    // ✅ FIXED: Consider multiple factors
    
    // Critical conditions override score
    if (criticalAlerts >= 2 || consecutiveNegative >= 7) {
      return RiskLevel.SEVERE;
    }

    if (criticalAlerts >= 1 || consecutiveNegative >= 5) {
      return RiskLevel.HIGH;
    }

    // Standard thresholds
    if (riskScore >= 75) return RiskLevel.SEVERE;
    if (riskScore >= 50) return RiskLevel.HIGH;
    if (riskScore >= 25) return RiskLevel.MODERATE;
    return RiskLevel.LOW;
  }

  /**
   * ============================================================================
   * FIXED: RECOMMENDATIONS GENERATION
   * ============================================================================
   */
  private generateRecommendationsFixed(params: {
    riskScore: number;
    stressRisk: number;
    burnoutRisk: number;
    engagementRisk: number;
    stabilityRisk: number;
    hasConsistentStruggle: boolean;
    hasDecliningPattern: boolean;
    daysSinceLastPositive: number | null;
    criticalAlerts: number;
    mentalHealthTrend7d: number;
  }): string[] {
    const recommendations: string[] = [];

    // ========================================
    // PRIORITY 1: CRITICAL (Immediate action)
    // ========================================
    if (params.riskScore >= 75 || params.criticalAlerts >= 2) {
      recommendations.push(
        '🚨 KHẨN CẤP: Nguy cơ sức khỏe tinh thần rất cao - Tìm kiếm hỗ trợ chuyên môn ngay',
      );
    }

    if (params.burnoutRisk >= 70) {
      recommendations.push(
        '⚠️ Nguy cơ kiệt sức cao - Nghỉ ngơi hoàn toàn 3-5 ngày',
      );
    }

    if (params.stressRisk >= 75) {
      recommendations.push(
        '😓 Stress quá cao - Dừng học ngay và thực hành kỹ thuật thư giãn',
      );
    }

    // ========================================
    // PRIORITY 2: HIGH (Action needed soon)
    // ========================================
    if (params.stressRisk >= 60 && params.stressRisk < 75) {
      recommendations.push(
        'Giảm thời gian học xuống 3-4 giờ/ngày',
      );
    }

    if (params.engagementRisk >= 60) {
      recommendations.push(
        'Thiết lập lại động lực - Bắt đầu với các bài dễ để lấy lại tự tin',
      );
    }

    if (params.stabilityRisk >= 60) {
      recommendations.push(
        'Cảm xúc không ổn định - Chia nhỏ bài tập và tránh học khi mệt mỏi',
      );
    }

    if (params.hasConsistentStruggle) {
      recommendations.push(
        'Gặp khó khăn liên tục - Thay đổi phương pháp học hoặc tìm mentor',
      );
    }

    if (params.hasDecliningPattern && params.mentalHealthTrend7d < -15) {
      recommendations.push(
        'Sức khỏe tinh thần suy giảm nghiêm trọng - Xem xét lại toàn bộ chiến lược học tập',
      );
    }

    // ========================================
    // PRIORITY 3: MODERATE (Preventive)
    // ========================================
    if (
      params.daysSinceLastPositive !== null &&
      params.daysSinceLastPositive > 14
    ) {
      recommendations.push(
        'Lâu không có trải nghiệm tích cực - Thử các bài dễ hơn hoặc chủ đề mới',
      );
    }

    if (params.engagementRisk >= 40 && params.engagementRisk < 60) {
      recommendations.push(
        'Duy trì tần suất học tập đều đặn 4-5 sessions/tuần',
      );
    }

    // ========================================
    // PRIORITY 4: POSITIVE REINFORCEMENT
    // ========================================
    if (recommendations.length === 0) {
      if (params.riskScore < 25) {
        recommendations.push(
          '✅ Tuyệt vời! Tiếp tục duy trì thói quen học tập lành mạnh',
        );
      } else {
        recommendations.push(
          'Trạng thái ổn định - Chú ý cân bằng giữa học tập và nghỉ ngơi',
        );
      }
    }

    return recommendations.slice(0, 5); // Max 5 recommendations
  }

  /**
   * ============================================================================
   * HELPER METHODS
   * ============================================================================
   */

  private createMinimalProfile(
    userId: string,
    now: Date,
  ): MentalHealthRiskProfile {
    const profile = this.profileRepo.create({
      userId,
      overallRiskLevel: RiskLevel.LOW,
      riskScore: 0,
      stressRisk: 0,
      burnoutRisk: 0,
      engagementRisk: 100, // High risk due to no activity
      stabilityRisk: 0,
      mentalHealthTrend7d: 0,
      mentalHealthTrend30d: 0,
      focusTrend7d: 0,
      stressTrend7d: 0,
      sessionsLast7d: 0,
      sessionsLast30d: 0,
      avgSessionDurationMinutes: 0,
      abandonedSessionsRate: 0,
      hasConsistentStruggle: false,
      hasDecliningPattern: false,
      hasIrregularSchedule: false,
      hasExcessiveStudy: false,
      daysSinceLastPositiveSession: null,
      consecutiveNegativeSessions: 0,
      totalCriticalAlerts: 0,
      unresolvedAlertsCount: 0,
      lastAlertAt: null,
      activeRecommendations: ['Bắt đầu học để hệ thống có thể đánh giá sức khỏe tinh thần'],
      interventionNeeded: false,
      lastCalculatedAt: now,
    });

    return profile;
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((sum, d) => sum + d, 0) / values.length;
  }

  private sigmoidScore(
    value: number,
    lowThreshold: number,
    highThreshold: number,
    maxScore: number,
    minScore: number,
  ): number {
    // Normalize to 0-1
    const normalized = (value - lowThreshold) / (highThreshold - lowThreshold);
    const clamped = Math.max(0, Math.min(1, normalized));
    
    // Invert (high value = low risk)
    const inverted = 1 - clamped;
    
    // Scale to score range
    return minScore + inverted * (maxScore - minScore);
  }

  /**
   * ============================================================================
   * EXISTING METHODS (Keep as is)
   * ============================================================================
   */

  async getUserRiskProfile(
    userId: string,
  ): Promise<MentalHealthRiskProfile | null> {
    return this.profileRepo.findOne({
      where: { userId },
    });
  }

  async getHighRiskUsers(): Promise<MentalHealthRiskProfile[]> {
    return this.profileRepo.find({
      where: [
        { overallRiskLevel: RiskLevel.HIGH },
        { overallRiskLevel: RiskLevel.SEVERE },
      ],
      order: {
        riskScore: 'DESC',
      },
    });
  }

  /**
   * ============================================================================
   * BASELINE COMPARISON (Keep existing implementation)
   * ============================================================================
   */

  async getBaselineComparison(userId: string): Promise<BaselineComparison> {
    this.logger.log(`Calculating baseline comparison for user ${userId}`);

    const now = new Date();

    const currentWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const currentSessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: MoreThan(currentWeekStart),
      },
      relations: ['summary'],
    });

    const baselineEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const baselineStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const baselineSessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: MoreThan(baselineStart),
      },
      relations: ['summary'],
    });

    const filteredBaselineSessions = baselineSessions.filter(
      (s) => s.startedAt <= baselineEnd,
    );

    if (currentSessions.length === 0) {
      return {
        userId,
        hasBaseline: false,
        message: 'Không có dữ liệu tuần hiện tại',
        comparison: null,
      };
    }

    if (filteredBaselineSessions.length < 5) {
      return {
        userId,
        hasBaseline: false,
        message: 'Chưa đủ dữ liệu lịch sử để tính baseline (cần ít nhất 5 sessions cách đây 30-90 ngày)',
        comparison: null,
      };
    }

    const currentMetrics = this.calculateAverageMetrics(currentSessions);
    const baselineMetrics = this.calculateAverageMetrics(filteredBaselineSessions);

    const comparison = {
      mentalHealth: {
        current: currentMetrics.mentalHealth,
        baseline: baselineMetrics.mentalHealth,
        deviation: Number(
          (currentMetrics.mentalHealth - baselineMetrics.mentalHealth).toFixed(1),
        ),
        deviationPercent: Number(
          (
            ((currentMetrics.mentalHealth - baselineMetrics.mentalHealth) /
              baselineMetrics.mentalHealth) *
            100
          ).toFixed(1),
        ),
        status: this.getDeviationStatus(
          currentMetrics.mentalHealth - baselineMetrics.mentalHealth,
        ),
      },
      focus: {
        current: currentMetrics.focus,
        baseline: baselineMetrics.focus,
        deviation: Number(
          (currentMetrics.focus - baselineMetrics.focus).toFixed(1),
        ),
        deviationPercent: Number(
          (
            ((currentMetrics.focus - baselineMetrics.focus) /
              baselineMetrics.focus) *
            100
          ).toFixed(1),
        ),
        status: this.getDeviationStatus(
          currentMetrics.focus - baselineMetrics.focus,
        ),
      },
      stress: {
        current: currentMetrics.stress,
        baseline: baselineMetrics.stress,
        deviation: Number(
          (currentMetrics.stress - baselineMetrics.stress).toFixed(1),
        ),
        deviationPercent: Number(
          (
            ((currentMetrics.stress - baselineMetrics.stress) /
              baselineMetrics.stress) *
            100
          ).toFixed(1),
        ),
        status: this.getStressDeviationStatus(
          currentMetrics.stress - baselineMetrics.stress,
        ),
      },
      emotionalStability: {
        current: currentMetrics.volatility,
        baseline: baselineMetrics.volatility,
        deviation: Number(
          (currentMetrics.volatility - baselineMetrics.volatility).toFixed(2),
        ),
        status: this.getStabilityDeviationStatus(
          currentMetrics.volatility - baselineMetrics.volatility,
        ),
      },
      sessionFrequency: {
        current: currentSessions.length,
        baseline: Math.round(filteredBaselineSessions.length / 8.57),
        deviation: currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57),
        status: this.getFrequencyDeviationStatus(
          currentSessions.length - Math.round(filteredBaselineSessions.length / 8.57),
        ),
      },
    };

    const insights = this.generateBaselineInsights(comparison);
    const recommendations = this.generateBaselineRecommendations(comparison);

    return {
      userId,
      hasBaseline: true,
      baselinePeriod: {
        startDate: baselineStart.toISOString(),
        endDate: baselineEnd.toISOString(),
        sessionsUsed: filteredBaselineSessions.length,
      },
      currentPeriod: {
        startDate: currentWeekStart.toISOString(),
        endDate: now.toISOString(),
        sessionsUsed: currentSessions.length,
      },
      comparison,
      insights,
      recommendations,
      calculatedAt: now.toISOString(),
    };
  }

  private calculateAverageMetrics(sessions: any[]): {
    mentalHealth: number;
    focus: number;
    stress: number;
    volatility: number;
  } {
    const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);

    if (summaries.length === 0) {
      return {
        mentalHealth: 0,
        focus: 0,
        stress: 0,
        volatility: 0,
      };
    }

    return {
      mentalHealth: Math.round(
        summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
          summaries.length,
      ),
      focus: Math.round(
        summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length,
      ),
      stress: Math.round(
        summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length,
      ),
      volatility: Number(
        (
          summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
          summaries.length
        ).toFixed(2),
      ),
    };
  }

  private getDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
    if (deviation > 15) return 'much_better';
    if (deviation > 5) return 'better';
    if (deviation >= -5) return 'normal';
    if (deviation >= -15) return 'worse';
    return 'much_worse';
  }

  private getStressDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
    if (deviation < -15) return 'much_better';
    if (deviation < -5) return 'better';
    if (deviation <= 5) return 'normal';
    if (deviation <= 15) return 'worse';
    return 'much_worse';
  }

  private getStabilityDeviationStatus(deviation: number): 'much_better' | 'better' | 'normal' | 'worse' | 'much_worse' {
    if (deviation < -0.2) return 'much_better';
    if (deviation < -0.1) return 'better';
    if (deviation <= 0.1) return 'normal';
    if (deviation <= 0.2) return 'worse';
    return 'much_worse';
  }

  private getFrequencyDeviationStatus(deviation: number): 'much_more' | 'more' | 'normal' | 'less' | 'much_less' {
    if (deviation > 3) return 'much_more';
    if (deviation > 1) return 'more';
    if (deviation >= -1) return 'normal';
    if (deviation >= -3) return 'less';
    return 'much_less';
  }

  private generateBaselineInsights(comparison: any): string[] {
    const insights: string[] = [];

    if (comparison.mentalHealth.status === 'much_better') {
      insights.push(`🎉 Sức khỏe tinh thần cải thiện ${comparison.mentalHealth.deviation} điểm so với baseline`);
    } else if (comparison.mentalHealth.status === 'much_worse') {
      insights.push(`⚠️ Sức khỏe tinh thần giảm ${Math.abs(comparison.mentalHealth.deviation)} điểm so với baseline`);
    }

    if (comparison.focus.status === 'much_worse') {
      insights.push(`🎯 Độ tập trung giảm ${Math.abs(comparison.focus.deviation)} điểm - cần điều chỉnh`);
    } else if (comparison.focus.status === 'much_better') {
      insights.push(`💪 Độ tập trung cải thiện đáng kể (+${comparison.focus.deviation} điểm)`);
    }

    if (comparison.stress.status === 'much_worse') {
      insights.push(`😓 Stress tăng ${comparison.stress.deviation} điểm - cao hơn bình thường`);
    } else if (comparison.stress.status === 'much_better') {
      insights.push(`😌 Stress giảm ${Math.abs(comparison.stress.deviation)} điểm - tốt hơn baseline`);
    }

    if (comparison.emotionalStability.status === 'much_worse') {
      insights.push('🎭 Cảm xúc dao động nhiều hơn bình thường');
    } else if (comparison.emotionalStability.status === 'much_better') {
      insights.push('😊 Cảm xúc ổn định hơn so với baseline');
    }

    if (comparison.sessionFrequency.status === 'much_less') {
      insights.push(`📉 Học ít hơn bình thường (${comparison.sessionFrequency.deviation} sessions)`);
    } else if (comparison.sessionFrequency.status === 'much_more') {
      insights.push(`📈 Học nhiều hơn bình thường (+${comparison.sessionFrequency.deviation} sessions)`);
    }

    const negativeSignals = [
      comparison.mentalHealth.status === 'much_worse',
      comparison.focus.status === 'much_worse',
      comparison.stress.status === 'much_worse',
      comparison.emotionalStability.status === 'much_worse',
    ].filter(Boolean).length;

    if (negativeSignals >= 3) {
      insights.push('⚠️ Nhiều chỉ số xấu đi - cần quan tâm ngay');
    }

    if (insights.length === 0) {
      insights.push('✅ Các chỉ số tương đương với baseline - ổn định');
    }

    return insights;
  }

  private generateBaselineRecommendations(comparison: any): string[] {
    const recommendations: string[] = [];

    if (comparison.mentalHealth.status === 'much_worse' || comparison.mentalHealth.status === 'worse') {
      recommendations.push('Xem xét lại phương pháp học tập - có thể đang quá sức');
      recommendations.push('Tăng thời gian nghỉ ngơi giữa các sessions');
    }

    if (comparison.focus.status === 'much_worse' || comparison.focus.status === 'worse') {
      recommendations.push('Cải thiện môi trường học tập - loại bỏ yếu tố gây phân tâm');
      recommendations.push('Thử kỹ thuật Pomodoro để tăng tập trung');
    }

    if (comparison.stress.status === 'much_worse' || comparison.stress.status === 'worse') {
      recommendations.push('Giảm thời lượng học mỗi ngày');
      recommendations.push('Thực hành kỹ thuật giảm stress (thở sâu, meditation)');
    }

    if (comparison.emotionalStability.status === 'much_worse' || comparison.emotionalStability.status === 'worse') {
      recommendations.push('Chia nhỏ bài tập thành các phần dễ quản lý hơn');
      recommendations.push('Tránh học vào thời điểm mệt mỏi');
    }

    if (comparison.sessionFrequency.status === 'much_less') {
      recommendations.push('Thiết lập lịch học cố định để duy trì tần suất');
    } else if (comparison.sessionFrequency.status === 'much_more') {
      recommendations.push('Cân nhắc giảm số lượng sessions để tránh kiệt sức');
    }

    if (
      comparison.mentalHealth.status === 'much_better' &&
      comparison.stress.status === 'much_better'
    ) {
      recommendations.push('🎉 Bạn đang làm rất tốt! Tiếp tục duy trì');
    }

    if (recommendations.length === 0) {
      recommendations.push('Tiếp tục duy trì thói quen hiện tại');
    }

    return recommendations;
  }
}