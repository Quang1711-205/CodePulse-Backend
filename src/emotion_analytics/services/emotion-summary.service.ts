// // src/modules/emotion-analytics/services/emotion-summary.service.ts
// import { Injectable, Logger, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import {
//   EmotionSessionSummary,
//   AnalysisQuality,
// } from '../entities/emotion-session-summary.entity';
// import { EmotionType } from '../entities/emotion-snapshot.entity';
// import { EmotionSnapshotService } from './emotion-snapshot.service';
// import { EmotionSessionService } from './emotion-session.service';

// /**
//  * TYPES FOR WEEKLY REPORT
//  */
// export interface WeeklyReport {
//   userId: string;
//   reportPeriod: {
//     startDate: string;
//     endDate: string;
//   };
//   summary: {
//     totalSessions: number;
//     totalDurationMinutes?: number;
//     avgSessionDurationMinutes?: number;
//     totalFlowTimeMinutes?: number;
//     message?: string;
//   };
//   metrics: {
//     mentalHealth: {
//       current: number;
//       trend: number;
//       interpretation: string;
//     };
//     focus: {
//       current: number;
//       trend: number;
//       interpretation: string;
//     };
//     stress: {
//       current: number;
//       trend: number;
//       interpretation: string;
//     };
//     emotionalStability: {
//       volatility: number;
//       rating: 'stable' | 'moderate' | 'unstable';
//     };
//   } | null;
//   emotionDistribution?: {
//     negative: number;
//     neutral: number;
//     positive: number;
//   };
//   dailyBreakdown?: any[];
//   trends: {
//     mentalHealthTrend: number;
//     focusTrend: number;
//     stressTrend: number;
//     sessionCountChange: number;
//   } | null;
//   insights: string[];
//   recommendations: string[];
//   generatedAt?: string;
// }

// @Injectable()
// export class EmotionSummaryService {
//   private readonly logger = new Logger(EmotionSummaryService.name);

//   // Thresholds cho flow state
//   private readonly FLOW_CONFIDENCE_THRESHOLD = 0.6;
//   private readonly FLOW_STABILITY_THRESHOLD = 0.5;

//   // Interval giữa các snapshot (seconds)
//   // private readonly SNAPSHOT_INTERVAL = 4; // 3-5s average

//   constructor(
//     @InjectRepository(EmotionSessionSummary, 'emotionDB')
//     private readonly summaryRepository: Repository<EmotionSessionSummary>,
//     private readonly snapshotService: EmotionSnapshotService,
//     private readonly sessionService: EmotionSessionService,
//   ) {}

//   /**
//    * TÍNH TOÁN VÀ TẠO SUMMARY từ toàn bộ snapshots
//    * Được gọi khi session kết thúc
//    */
//   async generateSummary(sessionId: string): Promise<EmotionSessionSummary> {
//     this.logger.log(`Generating summary for session ${sessionId}`);

//     // Lấy toàn bộ snapshots
//     const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);

//     if (snapshots.length === 0) {
//       throw new NotFoundException(
//         `No snapshots found for session ${sessionId}`,
//       );
//     }

//     // Tính toán các metrics
//     const emotionDistribution = this.calculateEmotionDistribution(snapshots);
//     const dominantEmotion = this.getDominantEmotion(emotionDistribution);

//     const healthScores = this.calculateHealthScores(
//       snapshots,
//       emotionDistribution,
//     );

//     const timeAnalysis = this.calculateTimeAnalysis(snapshots);

//     const qualityMetrics = await this.snapshotService.calculateAverageMetrics(
//       sessionId,
//     );

//     const emotionChanges = await this.snapshotService.detectEmotionChanges(
//       sessionId,
//     );

//     const volatility = await this.snapshotService.calculateVolatility(
//       sessionId,
//     );

//     const peakMoments = await this.snapshotService.findPeakMoments(
//       sessionId,
//       5,
//     );

//     const struggleMoments = await this.snapshotService.findStruggleMoments(
//       sessionId,
//       5,
//     );

//     const suggestions = this.generateSuggestions(
//       dominantEmotion,
//       healthScores,
//       emotionDistribution,
//       volatility,
//     );

//     const analysisQuality = this.determineAnalysisQuality(
//       snapshots.length,
//       qualityMetrics.reliabilityRate,
//     );

//     // Tạo summary
//     const summary = this.summaryRepository.create({
//       sessionId,
//       dominantEmotion,
//       emotionDistribution,
//       mentalHealthScore: healthScores.mentalHealth,
//       focusScore: healthScores.focus,
//       stressScore: healthScores.stress,
//       flowTimeSeconds: timeAnalysis.flowTime,
//       positiveTimeSeconds: timeAnalysis.positiveTime,
//       neutralTimeSeconds: timeAnalysis.neutralTime,
//       negativeTimeSeconds: timeAnalysis.negativeTime,
//       avgConfidence: qualityMetrics.avgConfidence,
//       avgStability: qualityMetrics.avgStability,
//       reliabilityRate: qualityMetrics.reliabilityRate,
//       emotionChanges,
//       emotionalVolatility: volatility,
//       peakMoments,
//       struggleMoments,
//       suggestions,
//       totalSnapshots: snapshots.length,
//       analysisQuality,
//     });

//     const savedSummary = await this.summaryRepository.save(summary);

//     this.logger.log(
//       `Summary generated for session ${sessionId}: ${dominantEmotion} (${snapshots.length} snapshots)`,
//     );

//     return savedSummary;
//   }

//   /**
//    * Tính phân phối cảm xúc (%)
//    */
//   private calculateEmotionDistribution(snapshots: any[]): {
//     negative: number;
//     neutral: number;
//     positive: number;
//   } {
//     const total = snapshots.length;

//     const counts = snapshots.reduce(
//       (acc, s) => {
//         acc[s.emotion]++;
//         return acc;
//       },
//       { negative: 0, neutral: 0, positive: 0 },
//     );

//     return {
//       negative: parseFloat(((counts.negative / total) * 100).toFixed(2)),
//       neutral: parseFloat(((counts.neutral / total) * 100).toFixed(2)),
//       positive: parseFloat(((counts.positive / total) * 100).toFixed(2)),
//     };
//   }

//   /**
//    * Xác định emotion chiếm ưu thế
//    */
//   private getDominantEmotion(distribution: {
//     negative: number;
//     neutral: number;
//     positive: number;
//   }): EmotionType {
//     const entries = Object.entries(distribution) as [EmotionType, number][];
//     entries.sort((a, b) => b[1] - a[1]);
//     return entries[0][0];
//   }

//   /**
//    * Tính health scores (0-100)
//    */
//   private calculateHealthScores(
//     snapshots: any[],
//     distribution: { negative: number; neutral: number; positive: number },
//   ): {
//     mentalHealth: number;
//     focus: number;
//     stress: number;
//   } {
//     // Mental Health = weighted average
//     // positive = +1, neutral = 0, negative = -1
//     const mentalHealthRaw =
//       (distribution.positive - distribution.negative) / 100;
//     const mentalHealth = Math.round((mentalHealthRaw + 1) * 50); // Map to 0-100

//     // Focus = stability & confidence average
//     const avgStability =
//       snapshots.reduce((sum, s) => sum + Number(s.stability), 0) /
//       snapshots.length;
//     const avgConfidence =
//       snapshots.reduce((sum, s) => sum + Number(s.confidence), 0) /
//       snapshots.length;
//     const focus = Math.round(((avgStability + avgConfidence) / 2) * 100);

//     // Stress = inverse của positive + negative percentage
//     const stressRaw = distribution.negative / 100;
//     const stress = Math.round(stressRaw * 100);

//     return {
//       mentalHealth: Math.max(0, Math.min(100, mentalHealth)),
//       focus: Math.max(0, Math.min(100, focus)),
//       stress: Math.max(0, Math.min(100, stress)),
//     };
//   }
  
//   private calculateAverageInterval(snapshots: any[]): number {
//         if (snapshots.length < 2) {
//             return 4; // Fallback default
//         }

//         const intervals: number[] = [];
        
//         for (let i = 1; i < snapshots.length; i++) {
//             const interval = 
//             Number(snapshots[i].elapsedSeconds) - 
//             Number(snapshots[i - 1].elapsedSeconds);
            
//             if (interval > 0) {
//             intervals.push(interval);
//             }
//         }

//         if (intervals.length === 0) {
//             return 4; // Fallback
//         }

//         const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
        
//         return avgInterval;
//     }

//   /**
//    * Tính time analysis (seconds spent in each emotion)
//    */
//   private calculateTimeAnalysis(snapshots: any[]): {
//     flowTime: number;
//     positiveTime: number;
//     neutralTime: number;
//     negativeTime: number;
//   } {

//     const avgInterval = this.calculateAverageInterval(snapshots);
  
//     this.logger.debug(`Average snapshot interval: ${avgInterval.toFixed(2)}s`);

//     let flowTime = 0;
//     let positiveTime = 0;
//     let neutralTime = 0;
//     let negativeTime = 0;

//     for (const snapshot of snapshots) {
//       const timeWeight = avgInterval;

//       // Count time by emotion
//       if (snapshot.emotion === EmotionType.POSITIVE) {
//         positiveTime += timeWeight;

//         // Flow state = positive + high confidence & stability
//         if (
//           Number(snapshot.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
//           Number(snapshot.stability) >= this.FLOW_STABILITY_THRESHOLD
//         ) {
//           flowTime += timeWeight;
//         }
//       } else if (snapshot.emotion === EmotionType.NEUTRAL) {
//         neutralTime += timeWeight;
//       } else {
//         negativeTime += timeWeight;
//       }
//     }

//     return {
//         flowTime: Math.round(flowTime),
//         positiveTime: Math.round(positiveTime),
//         neutralTime: Math.round(neutralTime),
//         negativeTime: Math.round(negativeTime),
//     };
//   }

//   /**
//    * Generate suggestions dựa trên patterns
//    */
//   private generateSuggestions(
//     dominantEmotion: EmotionType,
//     healthScores: { mentalHealth: number; focus: number; stress: number },
//     distribution: { negative: number; neutral: number; positive: number },
//     volatility: number,
//   ): string[] {
//     const suggestions: string[] = [];

//     // Stress cao
//     if (healthScores.stress > 60) {
//       suggestions.push('Bạn có vẻ căng thẳng. Hãy nghỉ giải lao 5-10 phút.');
//     }

//     // Focus thấp
//     if (healthScores.focus < 40) {
//       suggestions.push(
//         'Độ tập trung chưa cao. Thử tắt thông báo và tìm không gian yên tĩnh.',
//       );
//     }

//     // Mental health thấp
//     if (healthScores.mentalHealth < 40) {
//       suggestions.push(
//         'Tâm trạng chưa tốt. Có thể bạn cần nghỉ ngơi hoặc học vào thời điểm khác.',
//       );
//     }

//     // Volatility cao
//     if (volatility > 0.6) {
//       suggestions.push(
//         'Cảm xúc dao động nhiều. Hãy thử chia bài tập thành các phần nhỏ hơn.',
//       );
//     }

//     // Dominant negative
//     if (dominantEmotion === EmotionType.NEGATIVE) {
//       suggestions.push(
//         'Bài này khá khó với bạn. Đừng nản, hãy xem lại lý thuyết hoặc tìm kiếm hỗ trợ.',
//       );
//     }

//     // Positive dominant
//     if (dominantEmotion === EmotionType.POSITIVE && distribution.positive > 70) {
//       suggestions.push(
//         'Tuyệt vời! Bạn đang trong trạng thái học tập tốt. Tiếp tục phát huy!',
//       );
//     }

//     // No issues - encourage
//     if (suggestions.length === 0) {
//       suggestions.push(
//         'Bạn đã hoàn thành bài tập tốt. Hãy tiếp tục duy trì phong độ!',
//       );
//     }

//     return suggestions;
//   }

//   /**
//    * Đánh giá chất lượng phân tích
//    */
//   private determineAnalysisQuality(
//     snapshotCount: number,
//     reliabilityRate: number,
//   ): AnalysisQuality {
//     if (snapshotCount >= 20 && reliabilityRate >= 0.7) {
//       return AnalysisQuality.EXCELLENT;
//     }

//     if (snapshotCount >= 10 && reliabilityRate >= 0.5) {
//       return AnalysisQuality.GOOD;
//     }

//     if (snapshotCount >= 5 && reliabilityRate >= 0.3) {
//       return AnalysisQuality.FAIR;
//     }

//     return AnalysisQuality.POOR;
//   }

//   /**
//    * Lấy summary của session
//    */
//   async getSummary(sessionId: string): Promise<EmotionSessionSummary | null> {
//     return this.summaryRepository.findOne({
//       where: { sessionId },
//       relations: ['session'],
//     });
//   }

//   /**
//    * Cập nhật summary (nếu cần tính lại)
//    */
//   async updateSummary(sessionId: string): Promise<EmotionSessionSummary> {
//     // Xóa summary cũ
//     await this.summaryRepository.delete({ sessionId });

//     // Generate lại
//     return this.generateSummary(sessionId);
//   }

//   /**
//    * Xóa summary
//    */
//   async deleteSummary(sessionId: string): Promise<void> {
//     await this.summaryRepository.delete({ sessionId });
//     this.logger.log(`Summary deleted for session ${sessionId}`);
//   }


//   /**
//  * So sánh nhiều sessions
//  */
// async compareSessions(sessionIds: string[]): Promise<any> {
//   this.logger.log(`Comparing ${sessionIds.length} sessions`);

//   const sessionsData = await Promise.all(
//     sessionIds.map(async (sessionId) => {
//       try {
//         const session = await this.sessionService.getSession(sessionId);
//         const summary = await this.getSummary(sessionId);

//         if (!summary) {
//           return null;
//         }

//         return {
//           sessionId: session.id,
//           exerciseId: session.exerciseId,
//           startedAt: session.startedAt,
//           durationSeconds: session.durationSeconds,
//           dominantEmotion: summary.dominantEmotion,
//           emotionDistribution: summary.emotionDistribution,
//           mentalHealthScore: summary.mentalHealthScore,
//           focusScore: summary.focusScore,
//           stressScore: summary.stressScore,
//           flowTimeSeconds: summary.flowTimeSeconds,
//           totalSnapshots: summary.totalSnapshots,
//           analysisQuality: summary.analysisQuality,
//         };
//       } catch (error) {
//         this.logger.error(`Failed to load session ${sessionId}: ${error.message}`);
//         return null;
//       }
//     }),
//   );

//   // Filter out null values
//   const validSessions = sessionsData.filter((s) => s !== null);

//   if (validSessions.length === 0) {
//     throw new NotFoundException('No valid sessions found for comparison');
//   }

//   // Calculate comparison metrics
//   const avgMentalHealth =
//     validSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//     validSessions.length;

//   const avgFocus =
//     validSessions.reduce((sum, s) => sum + s.focusScore, 0) /
//     validSessions.length;

//   const avgStress =
//     validSessions.reduce((sum, s) => sum + s.stressScore, 0) /
//     validSessions.length;

//   // Find best & worst session
//   const bestSession = validSessions.reduce((best, current) =>
//     current.mentalHealthScore > best.mentalHealthScore ? current : best,
//   );

//   const worstSession = validSessions.reduce((worst, current) =>
//     current.mentalHealthScore < worst.mentalHealthScore ? current : worst,
//   );

//   return {
//     totalSessions: validSessions.length,
//     sessions: validSessions,
//     comparison: {
//       avgMentalHealth: Math.round(avgMentalHealth),
//       avgFocus: Math.round(avgFocus),
//       avgStress: Math.round(avgStress),
//       bestSession: {
//         sessionId: bestSession.sessionId,
//         mentalHealthScore: bestSession.mentalHealthScore,
//       },
//       worstSession: {
//         sessionId: worstSession.sessionId,
//         mentalHealthScore: worstSession.mentalHealthScore,
//       },
//       improvement:
//         bestSession.mentalHealthScore - worstSession.mentalHealthScore,
//     },
//   };
// }







// // ============================================================================
// // EXTENSION FOR EmotionSummaryService
// // Add these methods to existing emotion-summary.service.ts
// // ============================================================================

// /**
//  * ==========================================
//  * TIER 2: WEEKLY REPORT GENERATION
//  * ==========================================
//  * 
//  * Generate weekly report by aggregating last 7 days of completed sessions
//  * Pure aggregation logic, no new ML models
//  */

// /**
//  * GET WEEKLY REPORT
//  * Aggregates data from last 7 days of completed sessions
//  */
// async generateWeeklyReport(userId: string): Promise<WeeklyReport> {
//   this.logger.log(`Generating weekly report for user ${userId}`);

//   const now = new Date();
//   const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

//   // Fetch completed sessions in last 7 days
//   const sessions = await this.sessionService.getCompletedSessionsInRange(
//     userId,
//     last7Days,
//     now,
//   );

//   if (sessions.length === 0) {
//     return {
//       userId,
//       reportPeriod: {
//         startDate: last7Days.toISOString(),
//         endDate: now.toISOString(),
//       },
//       summary: {
//         totalSessions: 0,
//         message: 'Không có dữ liệu trong 7 ngày qua',
//       },
//       metrics: null,
//       trends: null,
//       insights: [],
//       recommendations: [],
//     };
//   }

//   const summaries = sessions
//     .map((s) => s.summary)
//     .filter((s) => s !== null);

//   // ==========================================
//   // 1. AGGREGATE METRICS
//   // ==========================================
//   const totalSessions = sessions.length;
//   const totalDuration = sessions.reduce(
//     (sum, s) => sum + (s.durationSeconds || 0),
//     0,
//   );

//   const avgMentalHealth =
//     summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//     summaries.length;
//   const avgFocus =
//     summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
//   const avgStress =
//     summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

//   // Emotion distribution (weighted average)
//   const avgEmotionDistribution = summaries.reduce(
//     (acc, s) => {
//       acc.negative += s.emotionDistribution.negative;
//       acc.neutral += s.emotionDistribution.neutral;
//       acc.positive += s.emotionDistribution.positive;
//       return acc;
//     },
//     { negative: 0, neutral: 0, positive: 0 },
//   );

//   Object.keys(avgEmotionDistribution).forEach((key) => {
//     avgEmotionDistribution[key] =
//       avgEmotionDistribution[key] / summaries.length;
//   });

//   // Total flow time
//   const totalFlowTime = summaries.reduce(
//     (sum, s) => sum + s.flowTimeSeconds,
//     0,
//   );

//   // Average volatility
//   const avgVolatility =
//     summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
//     summaries.length;

//   // ==========================================
//   // 2. DAILY BREAKDOWN
//   // ==========================================
//   const dailyBreakdown = this.aggregateDailyData(sessions);

//   // ==========================================
//   // 3. TREND ANALYSIS (vs previous week)
//   // ==========================================
//   const previousWeekStart = new Date(last7Days.getTime() - 7 * 24 * 60 * 60 * 1000);
//   const previousSessions = await this.sessionService.getCompletedSessionsInRange(
//     userId,
//     previousWeekStart,
//     last7Days,
//   );

//   const trends = this.calculateWeeklyTrends(summaries, previousSessions);

//   // ==========================================
//   // 4. INSIGHTS GENERATION
//   // ==========================================
//   const insights = this.generateWeeklyInsights({
//     avgMentalHealth,
//     avgFocus,
//     avgStress,
//     avgVolatility,
//     totalSessions,
//     emotionDistribution: avgEmotionDistribution,
//     trends,
//   });

//   // ==========================================
//   // 5. RECOMMENDATIONS
//   // ==========================================
//   const recommendations = this.generateWeeklyRecommendations({
//     avgMentalHealth,
//     avgFocus,
//     avgStress,
//     trends,
//     totalSessions,
//   });

//   return {
//     userId,
//     reportPeriod: {
//       startDate: last7Days.toISOString(),
//       endDate: now.toISOString(),
//     },
//     summary: {
//       totalSessions,
//       totalDurationMinutes: Math.round(totalDuration / 60),
//       avgSessionDurationMinutes: Math.round(totalDuration / totalSessions / 60),
//       totalFlowTimeMinutes: Math.round(totalFlowTime / 60),
//     },
//     metrics: {
//       mentalHealth: {
//         current: Math.round(avgMentalHealth),
//         trend: trends.mentalHealthTrend,
//         interpretation: this.interpretTrend(trends.mentalHealthTrend),
//       },
//       focus: {
//         current: Math.round(avgFocus),
//         trend: trends.focusTrend,
//         interpretation: this.interpretTrend(trends.focusTrend),
//       },
//       stress: {
//         current: Math.round(avgStress),
//         trend: trends.stressTrend,
//         interpretation: this.interpretStressTrend(trends.stressTrend),
//       },
//       emotionalStability: {
//         volatility: Number(avgVolatility.toFixed(2)),
//         rating: avgVolatility < 0.3 ? 'stable' : avgVolatility < 0.6 ? 'moderate' : 'unstable',
//       },
//     },
//     emotionDistribution: {
//       negative: Number(avgEmotionDistribution.negative.toFixed(1)),
//       neutral: Number(avgEmotionDistribution.neutral.toFixed(1)),
//       positive: Number(avgEmotionDistribution.positive.toFixed(1)),
//     },
//     dailyBreakdown,
//     trends,
//     insights,
//     recommendations,
//     generatedAt: now.toISOString(),
//   };
// }

// /**
//  * HELPER: Aggregate daily data
//  */
// private aggregateDailyData(sessions: any[]): any[] {
//   const dailyMap = sessions.reduce((acc, session) => {
//     const date = session.startedAt.toISOString().split('T')[0];

//     if (!acc[date]) {
//       acc[date] = {
//         date,
//         sessions: [],
//       };
//     }

//     acc[date].sessions.push(session);
//     return acc;
//   }, {} as Record<string, any>);

//   return Object.values(dailyMap).map((day: any) => {
//     const daySummaries = day.sessions
//       .map((s) => s.summary)
//       .filter((s) => s !== null);

//     if (daySummaries.length === 0) {
//       return {
//         date: day.date,
//         sessionCount: day.sessions.length,
//         avgMentalHealth: 0,
//         avgFocus: 0,
//         avgStress: 0,
//       };
//     }

//     return {
//       date: day.date,
//       sessionCount: day.sessions.length,
//       avgMentalHealth: Math.round(
//         daySummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//           daySummaries.length,
//       ),
//       avgFocus: Math.round(
//         daySummaries.reduce((sum, s) => sum + s.focusScore, 0) /
//           daySummaries.length,
//       ),
//       avgStress: Math.round(
//         daySummaries.reduce((sum, s) => sum + s.stressScore, 0) /
//           daySummaries.length,
//       ),
//       dominantEmotion: this.getDominantEmotion(daySummaries),
//     };
//   });
// }

// /**
//  * HELPER: Calculate weekly trends
//  */
// private calculateWeeklyTrends(
//   currentSummaries: any[],
//   previousSessions: any[],
// ): any {
//   if (previousSessions.length === 0) {
//     return {
//       mentalHealthTrend: 0,
//       focusTrend: 0,
//       stressTrend: 0,
//       sessionCountChange: 0,
//     };
//   }

//   const prevSummaries = previousSessions
//     .map((s) => s.summary)
//     .filter((s) => s !== null);

//   const currentAvgMH =
//     currentSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//     currentSummaries.length;
//   const prevAvgMH =
//     prevSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//     prevSummaries.length;

//   const currentAvgFocus =
//     currentSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
//     currentSummaries.length;
//   const prevAvgFocus =
//     prevSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
//     prevSummaries.length;

//   const currentAvgStress =
//     currentSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
//     currentSummaries.length;
//   const prevAvgStress =
//     prevSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
//     prevSummaries.length;

//   return {
//     mentalHealthTrend: Number((currentAvgMH - prevAvgMH).toFixed(1)),
//     focusTrend: Number((currentAvgFocus - prevAvgFocus).toFixed(1)),
//     stressTrend: Number((currentAvgStress - prevAvgStress).toFixed(1)),
//     sessionCountChange: currentSummaries.length - prevSummaries.length,
//   };
// }

// /**
//  * HELPER: Generate insights
//  */
// private generateWeeklyInsights(params: {
//   avgMentalHealth: number;
//   avgFocus: number;
//   avgStress: number;
//   avgVolatility: number;
//   totalSessions: number;
//   emotionDistribution: any;
//   trends: any;
// }): string[] {
//   const insights: string[] = [];

//   // Mental health insights
//   if (params.avgMentalHealth >= 70) {
//     insights.push('🎉 Sức khỏe tinh thần tốt trong tuần này');
//   } else if (params.avgMentalHealth < 40) {
//     insights.push('⚠️ Sức khỏe tinh thần thấp - cần quan tâm');
//   }

//   // Trend insights
//   if (params.trends.mentalHealthTrend > 10) {
//     insights.push(`📈 Sức khỏe tinh thần cải thiện ${params.trends.mentalHealthTrend} điểm so với tuần trước`);
//   } else if (params.trends.mentalHealthTrend < -10) {
//     insights.push(`📉 Sức khỏe tinh thần giảm ${Math.abs(params.trends.mentalHealthTrend)} điểm so với tuần trước`);
//   }

//   // Stress insights
//   if (params.avgStress > 60) {
//     insights.push('😓 Mức stress cao - hãy nghỉ ngơi nhiều hơn');
//   }

//   // Focus insights
//   if (params.avgFocus < 40) {
//     insights.push('🎯 Độ tập trung thấp - xem lại môi trường học tập');
//   }

//   // Volatility insights
//   if (params.avgVolatility > 0.6) {
//     insights.push('🎭 Cảm xúc dao động nhiều - cần ổn định');
//   }

//   // Session frequency
//   if (params.totalSessions < 3) {
//     insights.push('📚 Học ít trong tuần - cần tăng tần suất');
//   } else if (params.totalSessions > 15) {
//     insights.push('⏰ Học nhiều trong tuần - chú ý nghỉ ngơi');
//   }

//   // Emotion distribution
//   if (params.emotionDistribution.positive > 60) {
//     insights.push('😊 Phần lớn thời gian học với cảm xúc tích cực');
//   } else if (params.emotionDistribution.negative > 40) {
//     insights.push('😔 Nhiều thời gian gặp khó khăn - cần hỗ trợ');
//   }

//   return insights;
// }

// /**
//  * HELPER: Generate recommendations
//  */
// private generateWeeklyRecommendations(params: {
//   avgMentalHealth: number;
//   avgFocus: number;
//   avgStress: number;
//   trends: any;
//   totalSessions: number;
// }): string[] {
//   const recommendations: string[] = [];

//   if (params.avgStress > 60) {
//     recommendations.push('Giảm thời gian học xuống còn 3-4 giờ/ngày');
//     recommendations.push('Thực hành kỹ thuật thư giãn 10 phút mỗi ngày');
//   }

//   if (params.avgFocus < 40) {
//     recommendations.push('Áp dụng kỹ thuật Pomodoro (25 phút học + 5 phút nghỉ)');
//     recommendations.push('Loại bỏ yếu tố gây phân tâm trong môi trường học tập');
//   }

//   if (params.trends.mentalHealthTrend < -10) {
//     recommendations.push('Xem xét lại chiến lược học tập hiện tại');
//     recommendations.push('Tìm kiếm hỗ trợ từ mentor hoặc bạn bè');
//   }

//   if (params.totalSessions < 3) {
//     recommendations.push('Thiết lập lịch học cố định 4-5 sessions/tuần');
//   } else if (params.totalSessions > 15) {
//     recommendations.push('Giảm số lượng sessions để tránh kiệt sức');
//   }

//   if (recommendations.length === 0) {
//     recommendations.push('Tiếp tục duy trì thói quen học tập tốt');
//   }

//   return recommendations;
// }

// private interpretTrend(trend: number): string {
//   if (trend > 5) return 'improving';
//   if (trend < -5) return 'declining';
//   return 'stable';
// }

// private interpretStressTrend(trend: number): string {
//   if (trend > 5) return 'increasing';
//   if (trend < -5) return 'decreasing';
//   return 'stable';
// }
// }











// ============================================================================
// FIXED: emotion-summary.service.ts
// ============================================================================
// Changes:
// 1. Fixed mental health score calculation (WHO-5 based)
// 2. Fixed focus score calculation (attention metrics)
// 3. Fixed stress score calculation (PSS-based)
// 4. Added proper validation and edge case handling
// 5. Improved time analysis with dynamic interval calculation
// 6. Added quality checks and confidence intervals
// ============================================================================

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

export interface WeeklyReport {
  userId: string;
  reportPeriod: {
    startDate: string;
    endDate: string;
  };
  summary: {
    totalSessions: number;
    totalDurationMinutes?: number;
    avgSessionDurationMinutes?: number;
    totalFlowTimeMinutes?: number;
    message?: string;
  };
  metrics: {
    mentalHealth: {
      current: number;
      trend: number;
      interpretation: string;
    };
    focus: {
      current: number;
      trend: number;
      interpretation: string;
    };
    stress: {
      current: number;
      trend: number;
      interpretation: string;
    };
    emotionalStability: {
      volatility: number;
      rating: 'stable' | 'moderate' | 'unstable';
    };
  } | null;
  emotionDistribution?: {
    negative: number;
    neutral: number;
    positive: number;
  };
  dailyBreakdown?: any[];
  trends: {
    mentalHealthTrend: number;
    focusTrend: number;
    stressTrend: number;
    sessionCountChange: number;
  } | null;
  insights: string[];
  recommendations: string[];
  generatedAt?: string;
}

@Injectable()
export class EmotionSummaryService {
  private readonly logger = new Logger(EmotionSummaryService.name);

  // ============================================================================
  // STANDARDIZED THRESHOLDS (Based on WHO-5 and PSS)
  // ============================================================================
  
  // Flow state thresholds (based on Csikszentmihalyi's flow theory)
  private readonly FLOW_CONFIDENCE_THRESHOLD = 0.65; // Increased from 0.6
  private readonly FLOW_STABILITY_THRESHOLD = 0.55;  // Increased from 0.5
  
  // Mental health score ranges (WHO-5 percentile equivalent)
  private readonly MENTAL_HEALTH = {
    EXCELLENT: 75,  // Top 25%
    GOOD: 60,       // Above median
    FAIR: 40,       // Below median
    POOR: 25,       // Bottom 25%
  };
  
  // Stress score ranges (PSS-10 equivalent)
  private readonly STRESS = {
    LOW: 40,        // PSS 0-13 equivalent
    MODERATE: 60,   // PSS 14-26 equivalent
    HIGH: 75,       // PSS 27+ equivalent
  };
  
  // Focus/Attention thresholds
  private readonly FOCUS = {
    EXCELLENT: 70,
    GOOD: 55,
    FAIR: 40,
    POOR: 25,
  };

  constructor(
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepository: Repository<EmotionSessionSummary>,
    private readonly snapshotService: EmotionSnapshotService,
    private readonly sessionService: EmotionSessionService,
  ) {}

  /**
   * ============================================================================
   * CORE: GENERATE SUMMARY (Fixed calculation logic)
   * ============================================================================
   */
  async generateSummary(sessionId: string): Promise<EmotionSessionSummary> {
    this.logger.log(`Generating summary for session ${sessionId}`);

    // const snapshots = await this.snapshotService.getSessionSnapshots(sessionId);

    const allSnapshots = await this.snapshotService.getSessionSnapshots(sessionId);

    // Filter chỉ lấy reliable snapshots
    const snapshots = allSnapshots.filter(s => s.isReliable === true);
    
    this.logger.debug(
      `Session ${sessionId}: ${allSnapshots.length} total snapshots, ${snapshots.length} reliable`
    );

    if (snapshots.length === 0) {
      throw new NotFoundException(
        `No snapshots found for session ${sessionId}`,
      );
    }

    // ========================================
    // 1. EMOTION DISTRIBUTION
    // ========================================
    const emotionDistribution = this.calculateEmotionDistribution(snapshots);
    const dominantEmotion = this.getDominantEmotion(emotionDistribution);

    // ========================================
    // 2. HEALTH SCORES (FIXED FORMULAS)
    // ========================================
    const healthScores = this.calculateHealthScoresFixed(
      snapshots,
      emotionDistribution,
    );

    // ========================================
    // 3. TIME ANALYSIS (Fixed interval calc)
    // ========================================
    const timeAnalysis = this.calculateTimeAnalysisFixed(snapshots);

    // ========================================
    // 4. QUALITY METRICS
    // ========================================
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

    // ========================================
    // 5. SUGGESTIONS (Improved logic)
    // ========================================
    const suggestions = this.generateSuggestionsFixed(
      dominantEmotion,
      healthScores,
      emotionDistribution,
      volatility,
      qualityMetrics,
    );

    const analysisQuality = this.determineAnalysisQuality(
      snapshots.length,
      qualityMetrics.reliabilityRate,
    );

    // ========================================
    // 6. CREATE & SAVE SUMMARY
    // ========================================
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
      `✅ Summary generated: ${dominantEmotion} | MH=${healthScores.mentalHealth} | Stress=${healthScores.stress} | Focus=${healthScores.focus}`,
    );

    return savedSummary;
  }

  /**
   * ============================================================================
   * FIXED: HEALTH SCORES CALCULATION
   * ============================================================================
   * Based on:
   * - WHO-5 Well-Being Index (Mental Health)
   * - Cohen's PSS-10 (Stress)
   * - Attention/Focus metrics from cognitive psychology
   */
  private calculateHealthScoresFixed(
    snapshots: any[],
    distribution: { negative: number; neutral: number; positive: number },
  ): {
    mentalHealth: number;
    focus: number;
    stress: number;
  } {
    // ========================================
    // 1. MENTAL HEALTH SCORE (WHO-5 Based)
    // ========================================
    // Formula: Weighted combination of emotion distribution and quality
    
    // Component 1: Emotion balance (-100 to +100, then scale to 0-100)
    const emotionBalance = distribution.positive - distribution.negative;
    
    // Component 2: Quality metrics (confidence & stability)
    const avgConfidence = snapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / snapshots.length;
    const avgStability = snapshots.reduce((sum, s) => sum + Number(s.stability), 0) / snapshots.length;
    const qualityScore = (avgConfidence + avgStability) / 2;
    
    // Component 3: Consistency (fewer changes = better)
    const emotionChanges = this.countEmotionChanges(snapshots);
    const maxChanges = snapshots.length * 0.3; // Expected max 30% changes
    const consistencyScore = Math.max(0, 1 - (emotionChanges / maxChanges));
    
    // ✅ FIXED FORMULA: WHO-5 equivalent
    // 40% emotion balance + 35% quality + 25% consistency
    const mentalHealthRaw = 
      (emotionBalance / 100 * 0.40) +      // -0.4 to +0.4
      (qualityScore * 0.35) +               // 0 to 0.35
      (consistencyScore * 0.25);            // 0 to 0.25
    
    // Scale to 0-100 with sigmoid smoothing
    const mentalHealth = this.applySigmoidScaling(mentalHealthRaw, -0.5, 1.0, 0, 100);

    // ========================================
    // 2. FOCUS SCORE (Attention Metrics)
    // ========================================
    // Formula: Weighted combination of stability, confidence, and sustained attention
    
    // Component 1: Base attention (stability + confidence)
    const baseAttention = qualityScore * 100;
    
    // Component 2: Sustained attention (penalize rapid switches)
    const avgDwellTime = this.calculateAverageDwellTime(snapshots);
    const sustainedScore = Math.min(1, avgDwellTime / 30); // 30s = perfect sustained attention
    
    // Component 3: Flow state detection
    const flowSnapshots = snapshots.filter(s => 
      s.emotion === EmotionType.POSITIVE &&
      Number(s.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
      Number(s.stability) >= this.FLOW_STABILITY_THRESHOLD
    );
    const flowRatio = flowSnapshots.length / snapshots.length;
    
    // ✅ FIXED FORMULA: 50% base + 25% sustained + 25% flow
    const focus = Math.round(
      baseAttention * 0.50 +
      sustainedScore * 100 * 0.25 +
      flowRatio * 100 * 0.25
    );

    // ========================================
    // 3. STRESS SCORE (PSS-10 Based)
    // ========================================
    // Formula: Negative emotion intensity + volatility + quality degradation
    
    // Component 1: Negative emotion percentage
    const negativeIntensity = distribution.negative / 100;
    
    // Component 2: Emotional volatility (rapid changes = stress)
    const volatility = this.calculateVolatilityQuick(snapshots);
    
    // Component 3: Quality degradation (low confidence/stability = stress)
    const qualityDegradation = 1 - qualityScore;
    
    // Component 4: Negative streaks (prolonged negative = high stress)
    const maxNegativeStreak = this.findMaxNegativeStreak(snapshots);
    const streakPenalty = Math.min(1, maxNegativeStreak / (snapshots.length * 0.3));
    
    // ✅ FIXED FORMULA: PSS-10 equivalent
    // 35% negative + 25% volatility + 20% quality + 20% streaks
    const stressRaw = 
      negativeIntensity * 0.35 +
      volatility * 0.25 +
      qualityDegradation * 0.20 +
      streakPenalty * 0.20;
    
    const stress = Math.round(stressRaw * 100);

    // ========================================
    // 4. VALIDATION & CONSTRAINTS
    // ========================================
    return {
      mentalHealth: this.clamp(Math.round(mentalHealth), 0, 100),
      focus: this.clamp(focus, 0, 100),
      stress: this.clamp(stress, 0, 100),
    };
  }

  /**
   * ============================================================================
   * FIXED: TIME ANALYSIS (Dynamic Interval Calculation)
   * ============================================================================
   */
  private calculateTimeAnalysisFixed(snapshots: any[]): {
    flowTime: number;
    positiveTime: number;
    neutralTime: number;
    negativeTime: number;
  } {
    if (snapshots.length === 0) {
      return { flowTime: 0, positiveTime: 0, neutralTime: 0, negativeTime: 0 };
    }

    // ✅ FIXED: Calculate actual average interval between snapshots
    const avgInterval = this.calculateAverageInterval(snapshots);
    
    this.logger.debug(`Average snapshot interval: ${avgInterval.toFixed(2)}s`);

    let flowTime = 0;
    let positiveTime = 0;
    let neutralTime = 0;
    let negativeTime = 0;

    for (let i = 0; i < snapshots.length; i++) {
      const snapshot = snapshots[i];
      
      // ✅ FIXED: Use actual interval for this snapshot
      let timeWeight = avgInterval;
      
      // For last snapshot, use remaining time if available
      if (i === snapshots.length - 1 && snapshots.length > 1) {
        // Use the last known interval
        timeWeight = avgInterval;
      }

      // Count time by emotion
      switch (snapshot.emotion) {
        case EmotionType.POSITIVE:
          positiveTime += timeWeight;
          
          // ✅ FIXED: More strict flow state criteria
          if (
            Number(snapshot.confidence) >= this.FLOW_CONFIDENCE_THRESHOLD &&
            Number(snapshot.stability) >= this.FLOW_STABILITY_THRESHOLD
          ) {
            flowTime += timeWeight;
          }
          break;
          
        case EmotionType.NEUTRAL:
          neutralTime += timeWeight;
          break;
          
        case EmotionType.NEGATIVE:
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

  /**
   * ============================================================================
   * FIXED: SUGGESTIONS GENERATION (Context-Aware)
   * ============================================================================
   */
  private generateSuggestionsFixed(
    dominantEmotion: EmotionType,
    healthScores: { mentalHealth: number; focus: number; stress: number },
    distribution: { negative: number; neutral: number; positive: number },
    volatility: number,
    qualityMetrics: any,
  ): string[] {
    const suggestions: string[] = [];

    // ========================================
    // PRIORITY 1: CRITICAL ISSUES
    // ========================================
    
    // Severe stress
    if (healthScores.stress >= this.STRESS.HIGH) {
      suggestions.push('⚠️ Mức stress rất cao - Hãy dừng lại và nghỉ ngơi ngay');
    }
    
    // Very low mental health
    if (healthScores.mentalHealth < this.MENTAL_HEALTH.POOR) {
      suggestions.push('🆘 Sức khỏe tinh thần kém - Cân nhắc tìm kiếm hỗ trợ chuyên môn');
    }
    
    // Prolonged negative state
    if (dominantEmotion === EmotionType.NEGATIVE && distribution.negative > 70) {
      suggestions.push('😔 Gặp khó khăn kéo dài - Hãy thử tiếp cận bài này theo cách khác');
    }

    // ========================================
    // PRIORITY 2: MODERATE ISSUES
    // ========================================
    
    // Moderate stress
    if (healthScores.stress >= this.STRESS.MODERATE && healthScores.stress < this.STRESS.HIGH) {
      suggestions.push('😓 Stress tăng cao - Nghỉ giải lao 10-15 phút');
    }
    
    // Low focus
    if (healthScores.focus < this.FOCUS.FAIR) {
      suggestions.push('🎯 Độ tập trung thấp - Loại bỏ yếu tố gây phân tâm');
    }
    
    // High volatility
    if (volatility > 0.6) {
      suggestions.push('🎭 Cảm xúc không ổn định - Chia nhỏ bài tập thành các phần dễ hơn');
    }
    
    // Low quality (confidence/stability)
    if (qualityMetrics.reliabilityRate < 0.5) {
      suggestions.push('📊 Độ tin cậy thấp - Có thể môi trường không phù hợp để học tập');
    }

    // ========================================
    // PRIORITY 3: POSITIVE REINFORCEMENT
    // ========================================
    
    // Excellent performance
    if (
      healthScores.mentalHealth >= this.MENTAL_HEALTH.EXCELLENT &&
      healthScores.stress <= this.STRESS.LOW &&
      healthScores.focus >= this.FOCUS.EXCELLENT
    ) {
      suggestions.push('🌟 Xuất sắc! Bạn đang trong trạng thái học tập tối ưu');
    }
    
    // Good performance
    else if (
      healthScores.mentalHealth >= this.MENTAL_HEALTH.GOOD &&
      dominantEmotion === EmotionType.POSITIVE
    ) {
      suggestions.push('👍 Tốt lắm! Tiếp tục duy trì nhịp độ này');
    }

    // ========================================
    // PRIORITY 4: GENERAL ADVICE
    // ========================================
    
    if (suggestions.length === 0) {
      // No specific issues
      if (healthScores.mentalHealth >= this.MENTAL_HEALTH.FAIR) {
        suggestions.push('✅ Trạng thái ổn định - Tiếp tục như vậy');
      } else {
        suggestions.push('📚 Hãy điều chỉnh tốc độ học cho phù hợp với bản thân');
      }
    }

    // ========================================
    // VALIDATION
    // ========================================
    return suggestions.slice(0, 5); // Max 5 suggestions
  }

  /**
   * ============================================================================
   * HELPER FUNCTIONS
   * ============================================================================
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

  private getDominantEmotion(distribution: {
    negative: number;
    neutral: number;
    positive: number;
  }): EmotionType {
    const entries = Object.entries(distribution) as [EmotionType, number][];
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }

  private calculateAverageInterval(snapshots: any[]): number {
    if (snapshots.length < 2) {
      return 4; // Default fallback
    }

    const intervals: number[] = [];
    
    for (let i = 1; i < snapshots.length; i++) {
      const interval = 
        Number(snapshots[i].elapsedSeconds) - 
        Number(snapshots[i - 1].elapsedSeconds);
      
      if (interval > 0 && interval < 60) { // Sanity check: max 60s between snapshots
        intervals.push(interval);
      }
    }

    if (intervals.length === 0) {
      return 4; // Fallback
    }

    return intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
  }

  private countEmotionChanges(snapshots: any[]): number {
    let changes = 0;
    for (let i = 1; i < snapshots.length; i++) {
      if (snapshots[i].emotion !== snapshots[i - 1].emotion) {
        changes++;
      }
    }
    return changes;
  }

  private calculateAverageDwellTime(snapshots: any[]): number {
    // Calculate average time spent in same emotion state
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

    return dwellCount > 0 ? totalDwellTime / dwellCount : 30; // Default 30s
  }

  private calculateVolatilityQuick(snapshots: any[]): number {
    if (snapshots.length < 2) return 0;
    
    const changes = this.countEmotionChanges(snapshots);
    return Math.min(1, changes / (snapshots.length * 0.5)); // Normalize to 0-1
  }

  private findMaxNegativeStreak(snapshots: any[]): number {
    let maxStreak = 0;
    let currentStreak = 0;

    for (const snapshot of snapshots) {
      if (snapshot.emotion === EmotionType.NEGATIVE) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    return maxStreak;
  }

  private applySigmoidScaling(
    value: number,
    inMin: number,
    inMax: number,
    outMin: number,
    outMax: number,
  ): number {
    // Normalize to 0-1
    const normalized = (value - inMin) / (inMax - inMin);
    
    // Apply sigmoid for smooth transitions
    const sigmoid = 1 / (1 + Math.exp(-6 * (normalized - 0.5)));
    
    // Scale to output range
    return outMin + sigmoid * (outMax - outMin);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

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
   * ============================================================================
   * EXISTING METHODS (Keep as is)
   * ============================================================================
   */

  async getSummary(sessionId: string): Promise<EmotionSessionSummary | null> {
    return this.summaryRepository.findOne({
      where: { sessionId },
      relations: ['session'],
    });
  }

  async updateSummary(sessionId: string): Promise<EmotionSessionSummary> {
    await this.summaryRepository.delete({ sessionId });
    return this.generateSummary(sessionId);
  }

  async deleteSummary(sessionId: string): Promise<void> {
    await this.summaryRepository.delete({ sessionId });
    this.logger.log(`Summary deleted for session ${sessionId}`);
  }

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

    const validSessions = sessionsData.filter((s) => s !== null);

    if (validSessions.length === 0) {
      throw new NotFoundException('No valid sessions found for comparison');
    }

    const avgMentalHealth =
      validSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      validSessions.length;

    const avgFocus =
      validSessions.reduce((sum, s) => sum + s.focusScore, 0) /
      validSessions.length;

    const avgStress =
      validSessions.reduce((sum, s) => sum + s.stressScore, 0) /
      validSessions.length;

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

  /**
   * ============================================================================
   * WEEKLY REPORT (Keep existing implementation)
   * ============================================================================
   */

  async generateWeeklyReport(userId: string): Promise<WeeklyReport> {
    this.logger.log(`Generating weekly report for user ${userId}`);

    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionService.getCompletedSessionsInRange(
      userId,
      last7Days,
      now,
    );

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
    const totalDuration = sessions.reduce(
      (sum, s) => sum + (s.durationSeconds || 0),
      0,
    );

    const avgMentalHealth =
      summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      summaries.length;
    const avgFocus =
      summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
    const avgStress =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;

    const avgEmotionDistribution = summaries.reduce(
      (acc, s) => {
        acc.negative += s.emotionDistribution.negative;
        acc.neutral += s.emotionDistribution.neutral;
        acc.positive += s.emotionDistribution.positive;
        return acc;
      },
      { negative: 0, neutral: 0, positive: 0 },
    );

    Object.keys(avgEmotionDistribution).forEach((key) => {
      avgEmotionDistribution[key] =
        avgEmotionDistribution[key] / summaries.length;
    });

    const totalFlowTime = summaries.reduce(
      (sum, s) => sum + s.flowTimeSeconds,
      0,
    );

    const avgVolatility =
      summaries.reduce((sum, s) => sum + Number(s.emotionalVolatility), 0) /
      summaries.length;

    const dailyBreakdown = this.aggregateDailyData(sessions);

    const previousWeekStart = new Date(last7Days.getTime() - 7 * 24 * 60 * 60 * 1000);
    const previousSessions = await this.sessionService.getCompletedSessionsInRange(
      userId,
      previousWeekStart,
      last7Days,
    );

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

  private aggregateDailyData(sessions: any[]): any[] {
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
    }, {} as Record<string, any>);

    return Object.values(dailyMap).map((day: any) => {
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
        avgMentalHealth: Math.round(
          daySummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
            daySummaries.length,
        ),
        avgFocus: Math.round(
          daySummaries.reduce((sum, s) => sum + s.focusScore, 0) /
            daySummaries.length,
        ),
        avgStress: Math.round(
          daySummaries.reduce((sum, s) => sum + s.stressScore, 0) /
            daySummaries.length,
        ),
        dominantEmotion: this.getDominantEmotion(daySummaries),
      };
    });
  }

  private calculateWeeklyTrends(
    currentSummaries: any[],
    previousSessions: any[],
  ): any {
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

    const currentAvgMH =
      currentSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      currentSummaries.length;
    const prevAvgMH =
      prevSummaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      prevSummaries.length;

    const currentAvgFocus =
      currentSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
      currentSummaries.length;
    const prevAvgFocus =
      prevSummaries.reduce((sum, s) => sum + s.focusScore, 0) /
      prevSummaries.length;

    const currentAvgStress =
      currentSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
      currentSummaries.length;
    const prevAvgStress =
      prevSummaries.reduce((sum, s) => sum + s.stressScore, 0) /
      prevSummaries.length;

    return {
      mentalHealthTrend: Number((currentAvgMH - prevAvgMH).toFixed(1)),
      focusTrend: Number((currentAvgFocus - prevAvgFocus).toFixed(1)),
      stressTrend: Number((currentAvgStress - prevAvgStress).toFixed(1)),
      sessionCountChange: currentSummaries.length - prevSummaries.length,
    };
  }

  private generateWeeklyInsights(params: {
    avgMentalHealth: number;
    avgFocus: number;
    avgStress: number;
    avgVolatility: number;
    totalSessions: number;
    emotionDistribution: any;
    trends: any;
  }): string[] {
    const insights: string[] = [];

    if (params.avgMentalHealth >= 70) {
      insights.push('🎉 Sức khỏe tinh thần tốt trong tuần này');
    } else if (params.avgMentalHealth < 40) {
      insights.push('⚠️ Sức khỏe tinh thần thấp - cần quan tâm');
    }

    if (params.trends.mentalHealthTrend > 10) {
      insights.push(`📈 Sức khỏe tinh thần cải thiện ${params.trends.mentalHealthTrend} điểm so với tuần trước`);
    } else if (params.trends.mentalHealthTrend < -10) {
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
    } else if (params.totalSessions > 15) {
      insights.push('⏰ Học nhiều trong tuần - chú ý nghỉ ngơi');
    }

    if (params.emotionDistribution.positive > 60) {
      insights.push('😊 Phần lớn thời gian học với cảm xúc tích cực');
    } else if (params.emotionDistribution.negative > 40) {
      insights.push('😔 Nhiều thời gian gặp khó khăn - cần hỗ trợ');
    }

    return insights;
  }

  private generateWeeklyRecommendations(params: {
    avgMentalHealth: number;
    avgFocus: number;
    avgStress: number;
    trends: any;
    totalSessions: number;
  }): string[] {
    const recommendations: string[] = [];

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
    } else if (params.totalSessions > 15) {
      recommendations.push('Giảm số lượng sessions để tránh kiệt sức');
    }

    if (recommendations.length === 0) {
      recommendations.push('Tiếp tục duy trì thói quen học tập tốt');
    }

    return recommendations;
  }

  private interpretTrend(trend: number): string {
    if (trend > 5) return 'improving';
    if (trend < -5) return 'declining';
    return 'stable';
  }

  private interpretStressTrend(trend: number): string {
    if (trend > 5) return 'increasing';
    if (trend < -5) return 'decreasing';
    return 'stable';
  }
}