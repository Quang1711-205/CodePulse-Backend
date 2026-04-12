// // import { Injectable, Logger } from '@nestjs/common';
// // import { InjectRepository } from '@nestjs/typeorm';
// // import { Repository, MoreThan } from 'typeorm';
// // import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
// // import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
// // import { MentalHealthAlert, AlertStatus } from '../entities/Mentals-healths-alert.entity';
// // import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
// // import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';
// // import { RiskProfileService } from './Risk-profile.service';
// // import { AlertDetectionService } from './Alert_detection.service';
// // import { InterventionService } from './Intervention.service';

// // @Injectable()
// // export class MentalHealthDashboardService {
// //   private readonly logger = new Logger(MentalHealthDashboardService.name);

// //   constructor(
// //     @InjectRepository(EmotionSession, 'emotionDB')
// //     private readonly sessionRepo: Repository<EmotionSession>,
// //     @InjectRepository(EmotionSessionSummary, 'emotionDB')
// //     private readonly summaryRepo: Repository<EmotionSessionSummary>,
// //     @InjectRepository(MentalHealthAlert, 'emotionDB')
// //     private readonly alertRepo: Repository<MentalHealthAlert>,
// //     @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
// //     private readonly profileRepo: Repository<MentalHealthRiskProfile>,
// //     @InjectRepository(InterventionLog, 'emotionDB')
// //     private readonly interventionRepo: Repository<InterventionLog>,
// //     private readonly riskProfileService: RiskProfileService,
// //     private readonly alertDetectionService: AlertDetectionService,
// //     private readonly interventionService: InterventionService,
// //   ) {}

// //   /**
// //    * ==========================================
// //    * 1. DASHBOARD OVERVIEW (Main API)
// //    * ==========================================
// //    */
// //   async getDashboardOverview(userId: string) {
// //     this.logger.log(`Getting dashboard overview for user ${userId}`);

// //     const now = new Date();
// //     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
// //     const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

// //     // Parallel fetch all data
// //     const [
// //       riskProfile,
// //       sessions30d,
// //       activeAlerts,
// //       recentInterventions,
// //       predictions,
// //     ] = await Promise.all([
// //       this.profileRepo.findOne({ where: { userId } }),
// //       this.sessionRepo.find({
// //         where: {
// //           userId,
// //           status: SessionStatus.COMPLETED,
// //           startedAt: MoreThan(last30Days),
// //         },
// //         relations: ['summary'],
// //         order: { startedAt: 'ASC' },
// //       }),
// //       this.alertRepo.find({
// //         where: {
// //           userId,
// //           status: AlertStatus.ACTIVE,
// //         },
// //         order: { severity: 'DESC', detectedAt: 'DESC' },
// //       }),
// //       this.interventionRepo.find({
// //         where: { userId },
// //         order: { createdAt: 'DESC' },
// //         take: 10,
// //       }),
// //       this.calculatePredictions(userId, 14),
// //     ]);

// //     // Build historical data for chart
// //     const historical = await this.buildHistoricalData(sessions30d);

// //     // Categorize alerts
// //     const alertCategories = this.categorizeAlerts(activeAlerts);

// //     // Current state
// //     const currentRiskScore = riskProfile?.riskScore || 0;
// //     const currentMood = this.calculateCurrentMood(sessions30d);
// //     const currentStress = riskProfile?.stressRisk || 0;
// //     const currentFocus = this.calculateCurrentFocus(sessions30d);

// //     return {
// //       current: {
// //         riskScore: Number(currentRiskScore.toFixed(1)),
// //         mood: Number(currentMood.toFixed(1)),
// //         stress: Number(currentStress.toFixed(1)),
// //         focus: Number(currentFocus.toFixed(1)),
// //         timestamp: now.toISOString(),
// //       },
// //       historical,
// //       predictions,
// //       thresholds: {
// //         warning: 60,
// //         danger: 75,
// //       },
// //       trends: {
// //         week: {
// //           change: riskProfile?.mentalHealthTrend7d || 0,
// //           direction: (riskProfile?.mentalHealthTrend7d || 0) > 0 ? 'up' : 'down',
// //         },
// //         month: {
// //           change: riskProfile?.mentalHealthTrend30d || 0,
// //           direction: (riskProfile?.mentalHealthTrend30d || 0) > 0 ? 'up' : 'down',
// //         },
// //       },
// //       riskProfile: riskProfile ? {
// //         level: riskProfile.overallRiskLevel,
// //         score: Number(riskProfile.riskScore.toFixed(1)),
// //         components: {
// //           stress: Number(riskProfile.stressRisk.toFixed(1)),
// //           burnout: Number(riskProfile.burnoutRisk.toFixed(1)),
// //           engagement: Number(riskProfile.engagementRisk.toFixed(1)),
// //           stability: Number(riskProfile.stabilityRisk.toFixed(1)),
// //         },
// //         trends: {
// //           mentalHealth7d: Number(riskProfile.mentalHealthTrend7d.toFixed(1)),
// //           mentalHealth30d: Number(riskProfile.mentalHealthTrend30d.toFixed(1)),
// //           focus7d: Number(riskProfile.focusTrend7d.toFixed(1)),
// //           stress7d: Number(riskProfile.stressTrend7d.toFixed(1)),
// //         },
// //         activity: {
// //           sessionsLast7d: riskProfile.sessionsLast7d,
// //           sessionsLast30d: riskProfile.sessionsLast30d,
// //           avgSessionMinutes: Number(riskProfile.avgSessionDurationMinutes.toFixed(1)),
// //           abandonedRate: Number(riskProfile.abandonedSessionsRate),
// //         },
// //         flags: {
// //           consistentStruggle: riskProfile.hasConsistentStruggle,
// //           decliningPattern: riskProfile.hasDecliningPattern,
// //           irregularSchedule: riskProfile.hasIrregularSchedule,
// //           excessiveStudy: riskProfile.hasExcessiveStudy,
// //         },
// //         interventionNeeded: riskProfile.interventionNeeded,
// //         recommendations: riskProfile.activeRecommendations || [],
// //       } : null,
// //       activeAlerts: {
// //         count: activeAlerts.length,
// //         critical: alertCategories.critical.length,
// //         warning: alertCategories.warning.length,
// //         info: alertCategories.info.length,
// //         alerts: activeAlerts.map(a => ({
// //           id: a.id,
// //           type: a.alertType,
// //           severity: a.severity,
// //           status: a.status,
// //           message: a.message,
// //           riskScore: a.riskScore,
// //           detectedAt: a.detectedAt,
// //           recommendations: a.recommendations,
// //         })),
// //       },
// //       recentInterventions: recentInterventions.map(i => ({
// //         id: i.id,
// //         alertId: i.alertId,
// //         type: i.interventionType,
// //         status: i.status,
// //         message: i.message,
// //         content: i.content,
// //         createdAt: i.createdAt,
// //         viewedAt: i.viewedAt,
// //         effectivenessRating: i.effectivenessRating,
// //       })),
// //     };
// //   }

// //   /**
// //    * ==========================================
// //    * 2. PREDICTIONS (cho Timeline Chart)
// //    * ==========================================
// //    */
// //   async getPredictions(userId: string, days: number = 14) {
// //     return this.calculatePredictions(userId, days);
// //   }

// //   /**
// //    * CORE: Tính toán dự đoán dựa trên trend
// //    */
// //   private async calculatePredictions(userId: string, days: number) {
// //     const now = new Date();
// //     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

// //     const sessions = await this.sessionRepo.find({
// //       where: {
// //         userId,
// //         status: SessionStatus.COMPLETED,
// //         startedAt: MoreThan(last30Days),
// //       },
// //       relations: ['summary'],
// //       order: { startedAt: 'ASC' },
// //     });

// //     if (sessions.length < 3) {
// //       // Không đủ data để predict
// //       return [];
// //     }

// //     // Linear regression trên mental health scores
// //     const summaries = sessions.map(s => s.summary).filter(s => s !== null);
// //     const dataPoints = summaries.map((s, index) => ({
// //       x: index,
// //       y: s.mentalHealthScore,
// //     }));

// //     const { slope, intercept } = this.linearRegression(dataPoints);

// //     // Current risk score
// //     const riskProfile = await this.profileRepo.findOne({ where: { userId } });
// //     const currentRiskScore = riskProfile?.riskScore || 0;

// //     // Generate predictions
// //     const predictions = [];
// //     const startIndex = dataPoints.length;

// //     for (let i = 1; i <= days; i++) {
// //       const futureDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
// //       const predictedMentalHealth = slope * (startIndex + i) + intercept;

// //       // Convert mental health to risk score (inverse relationship)
// //       // Mental health: 0-100 (higher = better)
// //       // Risk score: 0-100 (higher = worse)
// //       const predictedRisk = Math.max(0, Math.min(100, 
// //         currentRiskScore + (100 - predictedMentalHealth) * 0.3
// //       ));

// //       // Calculate confidence (giảm dần theo thời gian)
// //       const confidence = Math.max(50, 95 - i * 3);

// //       predictions.push({
// //         date: futureDate.toISOString().split('T')[0],
// //         riskScore: Number(predictedRisk.toFixed(1)),
// //         mood: Number(predictedMentalHealth.toFixed(1)),
// //         confidence,
// //         factors: this.identifyRiskFactors(sessions, i),
// //       });
// //     }

// //     return predictions;
// //   }

// //   /**
// //    * Linear regression helper
// //    */
// //   private linearRegression(data: Array<{ x: number; y: number }>) {
// //     const n = data.length;
// //     let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

// //     for (const point of data) {
// //       sumX += point.x;
// //       sumY += point.y;
// //       sumXY += point.x * point.y;
// //       sumXX += point.x * point.x;
// //     }

// //     const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
// //     const intercept = (sumY - slope * sumX) / n;

// //     return { slope, intercept };
// //   }

// //   /**
// //    * Identify risk factors contributing to prediction
// //    */
// //   private identifyRiskFactors(sessions: EmotionSession[], daysAhead: number): string[] {
// //     const factors: string[] = [];

// //     // Analyze recent patterns
// //     const recentSessions = sessions.slice(-7);
// //     const summaries = recentSessions.map(s => s.summary).filter(s => s !== null);

// //     if (summaries.length === 0) return [];

// //     const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
// //     const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;

// //     if (avgStress > 60) {
// //       factors.push('high stress pattern');
// //     }

// //     if (avgFocus < 40) {
// //       factors.push('low focus trend');
// //     }

// //     const negativeCount = summaries.filter(s => s.dominantEmotion === 'negative').length;
// //     if (negativeCount >= 4) {
// //       factors.push('consistent negative emotions');
// //     }

// //     // Check for upcoming events (this would need calendar integration)
// //     // For now, we can check if it's near typical deadline periods
// //     if (daysAhead === 7 || daysAhead === 14) {
// //       factors.push('typical deadline period');
// //     }

// //     return factors;
// //   }

// //   /**
// //    * ==========================================
// //    * 3. REAL-TIME METRICS (cho Widget)
// //    * ==========================================
// //    */
// //   async getRealtimeMetrics(userId: string) {
// //     const now = new Date();
// //     const last1Hour = new Date(now.getTime() - 60 * 60 * 1000);

// //     // Get most recent session
// //     const recentSession = await this.sessionRepo.findOne({
// //       where: {
// //         userId,
// //         status: SessionStatus.ACTIVE,
// //       },
// //       relations: ['summary', 'snapshots'],
// //       order: { startedAt: 'DESC' },
// //     });

// //     if (!recentSession) {
// //       return {
// //         focus: { value: 0, trend: 'stable', lastUpdate: null },
// //         stress: { value: 0, trend: 'stable', lastUpdate: null },
// //         mood: { value: 0, trend: 'stable', lastUpdate: null },
// //         alerts: [],
// //       };
// //     }

// //     // Calculate current metrics from recent snapshots
// //     const recentSnapshots = recentSession.snapshots?.slice(-20) || [];
    
// //     let currentFocus = 0;
// //     let currentStress = 0;
// //     let currentMood = 50;

// //     if (recentSnapshots.length > 0) {
// //       const avgConfidence = recentSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / recentSnapshots.length;
// //       const avgStability = recentSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / recentSnapshots.length;
      
// //       currentFocus = Math.round(((avgConfidence + avgStability) / 2) * 100);
      
// //       const positiveCount = recentSnapshots.filter(s => s.emotion === 'positive').length;
// //       const negativeCount = recentSnapshots.filter(s => s.emotion === 'negative').length;
      
// //       currentStress = Math.round((negativeCount / recentSnapshots.length) * 100);
// //       currentMood = Math.round(((positiveCount - negativeCount) / recentSnapshots.length + 1) * 50);
// //     }

// //     // Calculate trends (compare with previous 20 snapshots)
// //     const previousSnapshots = recentSession.snapshots?.slice(-40, -20) || [];
// //     let focusTrend = 'stable';
// //     let stressTrend = 'stable';
// //     let moodTrend = 'stable';

// //     if (previousSnapshots.length >= 10) {
// //       const prevAvgConf = previousSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / previousSnapshots.length;
// //       const prevAvgStab = previousSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / previousSnapshots.length;
// //       const prevFocus = ((prevAvgConf + prevAvgStab) / 2) * 100;
      
// //       const focusDiff = currentFocus - prevFocus;
// //       if (focusDiff > 10) focusTrend = 'up';
// //       else if (focusDiff < -10) focusTrend = 'down';

// //       // Similar for stress and mood...
// //     }

// //     // Check for immediate alerts
// //     const immediateAlerts = [];
// //     if (currentStress > 70) {
// //       immediateAlerts.push({
// //         type: 'stress_spike',
// //         severity: 'warning',
// //         message: `Stress tăng cao (${currentStress}%)`,
// //         suggestedAction: 'take_break',
// //       });
// //     }

// //     return {
// //       focus: { 
// //         value: currentFocus, 
// //         trend: focusTrend, 
// //         lastUpdate: now.toISOString() 
// //       },
// //       stress: { 
// //         value: currentStress, 
// //         trend: stressTrend, 
// //         lastUpdate: now.toISOString() 
// //       },
// //       mood: { 
// //         value: currentMood, 
// //         trend: moodTrend, 
// //         lastUpdate: now.toISOString() 
// //       },
// //       alerts: immediateAlerts,
// //     };
// //   }

// //   /**
// //    * ==========================================
// //    * 4. BENCHMARK COMPARISON
// //    * ==========================================
// //    */
// //   async getBenchmarkComparison(userId: string) {
// //     // Get user's profile
// //     const userProfile = await this.profileRepo.findOne({ where: { userId } });

// //     if (!userProfile) {
// //       return null;
// //     }

// //     // Get all users' profiles for comparison (simplified - in production, would filter by cohort)
// //     const allProfiles = await this.profileRepo.find({
// //       order: { riskScore: 'ASC' },
// //     });

// //     if (allProfiles.length < 10) {
// //       return null; // Not enough data
// //     }

// //     // Calculate percentiles
// //     const riskScores = allProfiles.map(p => Number(p.riskScore)).sort((a, b) => a - b);
// //     const studyHours = allProfiles.map(p => p.sessionsLast30d * Number(p.avgSessionDurationMinutes) / 60).sort((a, b) => a - b);
// //     const burnoutScores = allProfiles.map(p => Number(p.burnoutRisk)).sort((a, b) => a - b);

// //     const userRiskScore = Number(userProfile.riskScore);
// //     const userStudyHours = userProfile.sessionsLast30d * Number(userProfile.avgSessionDurationMinutes) / 60;
// //     const userBurnoutRisk = Number(userProfile.burnoutRisk);

// //     const riskPercentile = this.calculatePercentile(riskScores, userRiskScore);
// //     const studyPercentile = this.calculatePercentile(studyHours, userStudyHours);
// //     const burnoutPercentile = this.calculatePercentile(burnoutScores, userBurnoutRisk);

// //     // Calculate averages
// //     const avgRiskScore = riskScores.reduce((sum, s) => sum + s, 0) / riskScores.length;
// //     const avgStudyHours = studyHours.reduce((sum, s) => sum + s, 0) / studyHours.length;
// //     const avgBurnout = burnoutScores.reduce((sum, s) => sum + s, 0) / burnoutScores.length;

// //     // Generate insights
// //     const insights: string[] = [];

// //     if (userRiskScore > avgRiskScore * 1.2) {
// //       insights.push(`Risk score cao hơn ${Math.round((userRiskScore / avgRiskScore - 1) * 100)}% so với trung bình`);
// //     }

// //     if (userStudyHours > avgStudyHours * 1.2) {
// //       insights.push(`Bạn đang học nhiều hơn ${Math.round((userStudyHours / avgStudyHours - 1) * 100)}% so với người khác`);
// //     }

// //     if (riskPercentile > 75) {
// //       insights.push('Risk score cao hơn 75% người dùng - cần chú ý');
// //     }

// //     return {
// //       user: {
// //         riskScore: userRiskScore,
// //         studyHours: Number(userStudyHours.toFixed(1)),
// //         burnoutRisk: userBurnoutRisk,
// //       },
// //       benchmark: {
// //         riskScore: { 
// //           avg: Number(avgRiskScore.toFixed(1)), 
// //           percentile: riskPercentile 
// //         },
// //         studyHours: { 
// //           avg: Number(avgStudyHours.toFixed(1)), 
// //           percentile: studyPercentile 
// //         },
// //         burnoutRisk: { 
// //           avg: Number(avgBurnout.toFixed(1)), 
// //           percentile: burnoutPercentile 
// //         },
// //       },
// //       insights,
// //     };
// //   }

// //   /**
// //    * ==========================================
// //    * HELPER METHODS
// //    * ==========================================
// //    */

// //   private async buildHistoricalData(sessions: EmotionSession[]) {
// //     return sessions.map(session => {
// //       const summary = session.summary;
      
// //       if (!summary) {
// //         return {
// //           date: session.startedAt.toISOString().split('T')[0],
// //           riskScore: 0,
// //           mood: 50,
// //           type: 'actual',
// //         };
// //       }

// //       // Convert mental health score to risk score
// //       const riskScore = Math.max(0, Math.min(100, 
// //         100 - summary.mentalHealthScore + summary.stressScore * 0.5
// //       ));

// //       return {
// //         date: session.startedAt.toISOString().split('T')[0],
// //         riskScore: Number(riskScore.toFixed(1)),
// //         mood: summary.mentalHealthScore,
// //         stress: summary.stressScore,
// //         focus: summary.focusScore,
// //         type: 'actual',
// //       };
// //     });
// //   }

// //   private categorizeAlerts(alerts: MentalHealthAlert[]) {
// //     return {
// //       critical: alerts.filter(a => a.severity === 'critical' || a.severity === 'emergency'),
// //       warning: alerts.filter(a => a.severity === 'warning'),
// //       info: alerts.filter(a => a.severity === 'info'),
// //     };
// //   }

// //   private calculateCurrentMood(sessions: EmotionSession[]): number {
// //     const recent = sessions.slice(-3);
// //     if (recent.length === 0) return 50;

// //     const summaries = recent.map(s => s.summary).filter(s => s !== null);
// //     if (summaries.length === 0) return 50;

// //     const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
// //     return avgMentalHealth;
// //   }

// //   private calculateCurrentFocus(sessions: EmotionSession[]): number {
// //     const recent = sessions.slice(-3);
// //     if (recent.length === 0) return 50;

// //     const summaries = recent.map(s => s.summary).filter(s => s !== null);
// //     if (summaries.length === 0) return 50;

// //     const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
// //     return avgFocus;
// //   }

// //   private calculatePercentile(sortedArray: number[], value: number): number {
// //     const index = sortedArray.findIndex(v => v >= value);
// //     if (index === -1) return 100;
// //     return Math.round((index / sortedArray.length) * 100);
// //   }
// // }






// import { Injectable, Logger } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, MoreThan } from 'typeorm';
// import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
// import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
// import { MentalHealthAlert, AlertStatus } from '../entities/Mentals-healths-alert.entity';
// import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
// import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';
// import { RiskProfileService } from './Risk-profile.service';
// import { AlertDetectionService } from './Alert_detection.service';
// import { InterventionService } from './Intervention.service';

// @Injectable()
// export class MentalHealthDashboardService {
//   private readonly logger = new Logger(MentalHealthDashboardService.name);

//   constructor(
//     @InjectRepository(EmotionSession, 'emotionDB')
//     private readonly sessionRepo: Repository<EmotionSession>,
//     @InjectRepository(EmotionSessionSummary, 'emotionDB')
//     private readonly summaryRepo: Repository<EmotionSessionSummary>,
//     @InjectRepository(MentalHealthAlert, 'emotionDB')
//     private readonly alertRepo: Repository<MentalHealthAlert>,
//     @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
//     private readonly profileRepo: Repository<MentalHealthRiskProfile>,
//     @InjectRepository(InterventionLog, 'emotionDB')
//     private readonly interventionRepo: Repository<InterventionLog>,
//     private readonly riskProfileService: RiskProfileService,
//     private readonly alertDetectionService: AlertDetectionService,
//     private readonly interventionService: InterventionService,
//   ) {}

//   /**
//    * ==========================================
//    * 1. DASHBOARD OVERVIEW (Main API)
//    * ==========================================
//    */
//   async getDashboardOverview(userId: string) {
//     this.logger.log(`Getting dashboard overview for user ${userId}`);

//     const now = new Date();
//     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
//     const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

//     // Parallel fetch all data
//     const [
//       riskProfile,
//       sessions30d,
//       activeAlerts,
//       recentInterventions,
//       predictions,
//     ] = await Promise.all([
//       this.profileRepo.findOne({ where: { userId } }),
//       this.sessionRepo.find({
//         where: {
//           userId,
//           status: SessionStatus.COMPLETED,
//           startedAt: MoreThan(last30Days),
//         },
//         relations: ['summary'],
//         order: { startedAt: 'ASC' },
//       }),
//       this.alertRepo.find({
//         where: {
//           userId,
//           status: AlertStatus.ACTIVE,
//         },
//         order: { severity: 'DESC', detectedAt: 'DESC' },
//       }),
//       this.interventionRepo.find({
//         where: { userId },
//         order: { createdAt: 'DESC' },
//         take: 10,
//       }),
//       this.calculatePredictions(userId, 14),
//     ]);

//     // Build historical data for chart
//     const historical = await this.buildHistoricalData(sessions30d);

//     // Categorize alerts
//     const alertCategories = this.categorizeAlerts(activeAlerts);

//     // Current state
//     const currentRiskScore = riskProfile?.riskScore || 0;
//     const currentMood = this.calculateCurrentMood(sessions30d);
//     const currentStress = riskProfile?.stressRisk || 0;
//     const currentFocus = this.calculateCurrentFocus(sessions30d);

//     return {
//       current: {
//         riskScore: Number(currentRiskScore.toFixed(1)),
//         mood: Number(currentMood.toFixed(1)),
//         stress: Number(currentStress.toFixed(1)),
//         focus: Number(currentFocus.toFixed(1)),
//         timestamp: now.toISOString(),
//       },
//       historical,
//       predictions,
//       thresholds: {
//         warning: 60,
//         danger: 75,
//       },
//       trends: {
//         week: {
//           change: riskProfile?.mentalHealthTrend7d || 0,
//           direction: (riskProfile?.mentalHealthTrend7d || 0) > 0 ? 'up' : 'down',
//         },
//         month: {
//           change: riskProfile?.mentalHealthTrend30d || 0,
//           direction: (riskProfile?.mentalHealthTrend30d || 0) > 0 ? 'up' : 'down',
//         },
//       },
//       riskProfile: riskProfile ? {
//         level: riskProfile.overallRiskLevel,
//         score: Number(riskProfile.riskScore.toFixed(1)),
//         components: {
//           stress: Number(riskProfile.stressRisk.toFixed(1)),
//           burnout: Number(riskProfile.burnoutRisk.toFixed(1)),
//           engagement: Number(riskProfile.engagementRisk.toFixed(1)),
//           stability: Number(riskProfile.stabilityRisk.toFixed(1)),
//         },
//         trends: {
//           mentalHealth7d: Number(riskProfile.mentalHealthTrend7d.toFixed(1)),
//           mentalHealth30d: Number(riskProfile.mentalHealthTrend30d.toFixed(1)),
//           focus7d: Number(riskProfile.focusTrend7d.toFixed(1)),
//           stress7d: Number(riskProfile.stressTrend7d.toFixed(1)),
//         },
//         activity: {
//           sessionsLast7d: riskProfile.sessionsLast7d,
//           sessionsLast30d: riskProfile.sessionsLast30d,
//           avgSessionMinutes: Number(riskProfile.avgSessionDurationMinutes.toFixed(1)),
//           abandonedRate: Number(riskProfile.abandonedSessionsRate),
//         },
//         flags: {
//           consistentStruggle: riskProfile.hasConsistentStruggle,
//           decliningPattern: riskProfile.hasDecliningPattern,
//           irregularSchedule: riskProfile.hasIrregularSchedule,
//           excessiveStudy: riskProfile.hasExcessiveStudy,
//         },
//         interventionNeeded: riskProfile.interventionNeeded,
//         recommendations: riskProfile.activeRecommendations || [],
//       } : null,
//       activeAlerts: {
//         count: activeAlerts.length,
//         critical: alertCategories.critical.length,
//         warning: alertCategories.warning.length,
//         info: alertCategories.info.length,
//         alerts: activeAlerts.map(a => ({
//           id: a.id,
//           type: a.alertType,
//           severity: a.severity,
//           status: a.status,
//           message: a.message,
//           riskScore: a.riskScore,
//           detectedAt: a.detectedAt,
//           recommendations: a.recommendations,
//         })),
//       },
//       recentInterventions: recentInterventions.map(i => ({
//         id: i.id,
//         alertId: i.alertId,
//         type: i.interventionType,
//         status: i.status,
//         message: i.message,
//         content: i.content,
//         createdAt: i.createdAt,
//         viewedAt: i.viewedAt,
//         effectivenessRating: i.effectivenessRating,
//       })),
//     };
//   }

//   /**
//    * ==========================================
//    * 2. PREDICTIONS (cho Timeline Chart)
//    * ==========================================
//    */
//   async getPredictions(userId: string, days: number = 14) {
//     return this.calculatePredictions(userId, days);
//   }

//   /**
//    * ✅ FIXED: Tính toán dự đoán dựa trên RISK SCORE trend (không phải mental health)
//    * 
//    * Logic mới:
//    * 1. Tính risk score từ historical sessions (giống logic trong buildHistoricalData)
//    * 2. Dự đoán risk score trực tiếp bằng linear regression
//    * 3. Thêm damping factor để tránh predictions quá cực đoan
//    * 4. Dự đoán các metrics phụ (mood, stress, focus) để hiển thị đầy đủ
//    */
//   private async calculatePredictions(userId: string, days: number) {
//     const now = new Date();
//     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

//     const sessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: MoreThan(last30Days),
//       },
//       relations: ['summary'],
//       order: { startedAt: 'ASC' },
//     });

//     if (sessions.length < 3) {
//       // Không đủ data để predict
//       return [];
//     }

//     const summaries = sessions.map(s => s.summary).filter(s => s !== null);

//     // ✅ FIX 1: Tính risk score từ sessions (giống buildHistoricalData)
//     const riskScoreDataPoints = summaries.map((s, index) => {
//       // Công thức giống với buildHistoricalData để nhất quán
//       const riskScore = Math.max(0, Math.min(100, 
//         100 - s.mentalHealthScore + s.stressScore * 0.5
//       ));
//       return { x: index, y: riskScore };
//     });

//     // ✅ FIX 2: Cũng dự đoán các metrics phụ để hiển thị đầy đủ
//     const mentalHealthDataPoints = summaries.map((s, index) => ({
//       x: index,
//       y: s.mentalHealthScore,
//     }));

//     const stressDataPoints = summaries.map((s, index) => ({
//       x: index,
//       y: s.stressScore,
//     }));

//     const focusDataPoints = summaries.map((s, index) => ({
//       x: index,
//       y: s.focusScore,
//     }));

//     // Calculate trends
//     const riskTrend = this.linearRegression(riskScoreDataPoints);
//     const mentalHealthTrend = this.linearRegression(mentalHealthDataPoints);
//     const stressTrend = this.linearRegression(stressDataPoints);
//     const focusTrend = this.linearRegression(focusDataPoints);

//     // Get current risk score from profile
//     const riskProfile = await this.profileRepo.findOne({ where: { userId } });
//     const currentRiskScore = riskProfile?.riskScore || 0;

//     // ✅ FIX 3: Thêm damping factor để smooth predictions
//     const DAMPING_FACTOR = 0.7; // 70% prediction, 30% current state
//     const REGRESSION_WEIGHT = 0.6; // Giảm ảnh hưởng của regression để tránh predictions quá mạnh

//     // Generate predictions
//     const predictions = [];
//     const startIndex = riskScoreDataPoints.length;

//     for (let i = 1; i <= days; i++) {
//       const futureDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);

//       // ✅ Predict risk score trực tiếp từ trend
//       const rawPredictedRisk = riskTrend.slope * (startIndex + i) + riskTrend.intercept;
      
//       // ✅ Apply damping để tránh predictions nhảy quá mạnh
//       const dampedPredictedRisk = currentRiskScore + (rawPredictedRisk - currentRiskScore) * DAMPING_FACTOR * REGRESSION_WEIGHT;
      
//       const predictedRisk = Math.max(0, Math.min(100, dampedPredictedRisk));

//       // Predict other metrics
//       const predictedMentalHealth = Math.max(0, Math.min(100,
//         mentalHealthTrend.slope * (startIndex + i) + mentalHealthTrend.intercept
//       ));

//       const predictedStress = Math.max(0, Math.min(100,
//         stressTrend.slope * (startIndex + i) + stressTrend.intercept
//       ));

//       const predictedFocus = Math.max(0, Math.min(100,
//         focusTrend.slope * (startIndex + i) + focusTrend.intercept
//       ));

//       // ✅ Calculate confidence (giảm dần theo thời gian và phụ thuộc vào data quality)
//       const dataQuality = Math.min(summaries.length / 30, 1); // More data = higher quality
//       const baseConfidence = 95 * dataQuality;
//       const confidence = Math.max(50, baseConfidence - i * 3);

//       predictions.push({
//         date: futureDate.toISOString().split('T')[0],
//         riskScore: Number(predictedRisk.toFixed(1)),
//         mood: Number(predictedMentalHealth.toFixed(1)),
//         stress: Number(predictedStress.toFixed(1)),
//         focus: Number(predictedFocus.toFixed(1)),
//         confidence: Math.round(confidence),
//         factors: this.identifyRiskFactors(sessions, i),
        
//         // ✅ Thêm thông tin debug (có thể xóa trong production)
//         _debug: {
//           rawPrediction: Number(rawPredictedRisk.toFixed(1)),
//           dampedPrediction: Number(dampedPredictedRisk.toFixed(1)),
//           currentRisk: Number(currentRiskScore.toFixed(1)),
//           trendSlope: Number(riskTrend.slope.toFixed(2)),
//         }
//       });
//     }

//     this.logger.log(`Generated ${predictions.length} predictions for user ${userId}`);
//     this.logger.log(`Current risk: ${currentRiskScore.toFixed(1)}, First prediction: ${predictions[0]?.riskScore}, Last prediction: ${predictions[predictions.length - 1]?.riskScore}`);

//     return predictions;
//   }

//   /**
//    * Linear regression helper
//    */
//   private linearRegression(data: Array<{ x: number; y: number }>) {
//     const n = data.length;
//     let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

//     for (const point of data) {
//       sumX += point.x;
//       sumY += point.y;
//       sumXY += point.x * point.y;
//       sumXX += point.x * point.x;
//     }

//     const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
//     const intercept = (sumY - slope * sumX) / n;

//     return { slope, intercept };
//   }

//   /**
//    * Identify risk factors contributing to prediction
//    */
//   private identifyRiskFactors(sessions: EmotionSession[], daysAhead: number): string[] {
//     const factors: string[] = [];

//     // Analyze recent patterns
//     const recentSessions = sessions.slice(-7);
//     const summaries = recentSessions.map(s => s.summary).filter(s => s !== null);

//     if (summaries.length === 0) return [];

//     const avgStress = summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
//     const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
//     const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;

//     // ✅ Improved factor identification
//     if (avgStress > 70) {
//       factors.push('stress cao kéo dài');
//     } else if (avgStress > 60) {
//       factors.push('stress tăng dần');
//     }

//     if (avgFocus < 30) {
//       factors.push('tập trung rất kém');
//     } else if (avgFocus < 40) {
//       factors.push('xu hướng mất tập trung');
//     }

//     if (avgMentalHealth < 40) {
//       factors.push('sức khỏe tinh thần yếu');
//     }

//     const negativeCount = summaries.filter(s => s.dominantEmotion === 'negative').length;
//     if (negativeCount >= 5) {
//       factors.push('cảm xúc tiêu cực liên tục');
//     } else if (negativeCount >= 4) {
//       factors.push('nhiều cảm xúc tiêu cực');
//     }

//     // Check for typical deadline periods
//     if (daysAhead === 7 || daysAhead === 14) {
//       factors.push('giai đoạn deadline thường gặp');
//     }

//     // If no specific factors, add general trend
//     if (factors.length === 0) {
//       factors.push('dựa trên xu hướng hiện tại');
//     }

//     return factors;
//   }

//   /**
//    * ==========================================
//    * 3. REAL-TIME METRICS (cho Widget)
//    * ==========================================
//    */
//   async getRealtimeMetrics(userId: string) {
//     const now = new Date();
//     const last1Hour = new Date(now.getTime() - 60 * 60 * 1000);

//     // Get most recent session
//     const recentSession = await this.sessionRepo.findOne({
//       where: {
//         userId,
//         status: SessionStatus.ACTIVE,
//       },
//       relations: ['summary', 'snapshots'],
//       order: { startedAt: 'DESC' },
//     });

//     if (!recentSession) {
//       return {
//         focus: { value: 0, trend: 'stable', lastUpdate: null },
//         stress: { value: 0, trend: 'stable', lastUpdate: null },
//         mood: { value: 0, trend: 'stable', lastUpdate: null },
//         alerts: [],
//       };
//     }

//     // Calculate current metrics from recent snapshots
//     const recentSnapshots = recentSession.snapshots?.slice(-20) || [];
    
//     let currentFocus = 0;
//     let currentStress = 0;
//     let currentMood = 50;

//     if (recentSnapshots.length > 0) {
//       const avgConfidence = recentSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / recentSnapshots.length;
//       const avgStability = recentSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / recentSnapshots.length;
      
//       currentFocus = Math.round(((avgConfidence + avgStability) / 2) * 100);
      
//       const positiveCount = recentSnapshots.filter(s => s.emotion === 'positive').length;
//       const negativeCount = recentSnapshots.filter(s => s.emotion === 'negative').length;
      
//       currentStress = Math.round((negativeCount / recentSnapshots.length) * 100);
//       currentMood = Math.round(((positiveCount - negativeCount) / recentSnapshots.length + 1) * 50);
//     }

//     // Calculate trends (compare with previous 20 snapshots)
//     const previousSnapshots = recentSession.snapshots?.slice(-40, -20) || [];
//     let focusTrend = 'stable';
//     let stressTrend = 'stable';
//     let moodTrend = 'stable';

//     if (previousSnapshots.length >= 10) {
//       const prevAvgConf = previousSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / previousSnapshots.length;
//       const prevAvgStab = previousSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / previousSnapshots.length;
//       const prevFocus = ((prevAvgConf + prevAvgStab) / 2) * 100;
      
//       const focusDiff = currentFocus - prevFocus;
//       if (focusDiff > 10) focusTrend = 'up';
//       else if (focusDiff < -10) focusTrend = 'down';

//       // Similar for stress and mood...
//     }

//     // Check for immediate alerts
//     const immediateAlerts = [];
//     if (currentStress > 70) {
//       immediateAlerts.push({
//         type: 'stress_spike',
//         severity: 'warning',
//         message: `Stress tăng cao (${currentStress}%)`,
//         suggestedAction: 'take_break',
//       });
//     }

//     return {
//       focus: { 
//         value: currentFocus, 
//         trend: focusTrend, 
//         lastUpdate: now.toISOString() 
//       },
//       stress: { 
//         value: currentStress, 
//         trend: stressTrend, 
//         lastUpdate: now.toISOString() 
//       },
//       mood: { 
//         value: currentMood, 
//         trend: moodTrend, 
//         lastUpdate: now.toISOString() 
//       },
//       alerts: immediateAlerts,
//     };
//   }

//   /**
//    * ==========================================
//    * 4. BENCHMARK COMPARISON
//    * ==========================================
//    */
//   async getBenchmarkComparison(userId: string) {
//     // Get user's profile
//     const userProfile = await this.profileRepo.findOne({ where: { userId } });

//     if (!userProfile) {
//       return null;
//     }

//     // Get all users' profiles for comparison (simplified - in production, would filter by cohort)
//     const allProfiles = await this.profileRepo.find({
//       order: { riskScore: 'ASC' },
//     });

//     if (allProfiles.length < 10) {
//       return null; // Not enough data
//     }

//     // Calculate percentiles
//     const riskScores = allProfiles.map(p => Number(p.riskScore)).sort((a, b) => a - b);
//     const studyHours = allProfiles.map(p => p.sessionsLast30d * Number(p.avgSessionDurationMinutes) / 60).sort((a, b) => a - b);
//     const burnoutScores = allProfiles.map(p => Number(p.burnoutRisk)).sort((a, b) => a - b);

//     const userRiskScore = Number(userProfile.riskScore);
//     const userStudyHours = userProfile.sessionsLast30d * Number(userProfile.avgSessionDurationMinutes) / 60;
//     const userBurnoutRisk = Number(userProfile.burnoutRisk);

//     const riskPercentile = this.calculatePercentile(riskScores, userRiskScore);
//     const studyPercentile = this.calculatePercentile(studyHours, userStudyHours);
//     const burnoutPercentile = this.calculatePercentile(burnoutScores, userBurnoutRisk);

//     // Calculate averages
//     const avgRiskScore = riskScores.reduce((sum, s) => sum + s, 0) / riskScores.length;
//     const avgStudyHours = studyHours.reduce((sum, s) => sum + s, 0) / studyHours.length;
//     const avgBurnout = burnoutScores.reduce((sum, s) => sum + s, 0) / burnoutScores.length;

//     // Generate insights
//     const insights: string[] = [];

//     if (userRiskScore > avgRiskScore * 1.2) {
//       insights.push(`Risk score cao hơn ${Math.round((userRiskScore / avgRiskScore - 1) * 100)}% so với trung bình`);
//     }

//     if (userStudyHours > avgStudyHours * 1.2) {
//       insights.push(`Bạn đang học nhiều hơn ${Math.round((userStudyHours / avgStudyHours - 1) * 100)}% so với người khác`);
//     }

//     if (riskPercentile > 75) {
//       insights.push('Risk score cao hơn 75% người dùng - cần chú ý');
//     }

//     return {
//       user: {
//         riskScore: userRiskScore,
//         studyHours: Number(userStudyHours.toFixed(1)),
//         burnoutRisk: userBurnoutRisk,
//       },
//       benchmark: {
//         riskScore: { 
//           avg: Number(avgRiskScore.toFixed(1)), 
//           percentile: riskPercentile 
//         },
//         studyHours: { 
//           avg: Number(avgStudyHours.toFixed(1)), 
//           percentile: studyPercentile 
//         },
//         burnoutRisk: { 
//           avg: Number(avgBurnout.toFixed(1)), 
//           percentile: burnoutPercentile 
//         },
//       },
//       insights,
//     };
//   }

//   /**
//    * ==========================================
//    * HELPER METHODS
//    * ==========================================
//    */

//   private async buildHistoricalData(sessions: EmotionSession[]) {
//     return sessions.map(session => {
//       const summary = session.summary;
      
//       if (!summary) {
//         return {
//           date: session.startedAt.toISOString().split('T')[0],
//           riskScore: 0,
//           mood: 50,
//           type: 'actual',
//         };
//       }

//       // Convert mental health score to risk score
//       // ✅ Công thức này cần nhất quán với prediction
//       const riskScore = Math.max(0, Math.min(100, 
//         100 - summary.mentalHealthScore + summary.stressScore * 0.5
//       ));

//       return {
//         date: session.startedAt.toISOString().split('T')[0],
//         riskScore: Number(riskScore.toFixed(1)),
//         mood: summary.mentalHealthScore,
//         stress: summary.stressScore,
//         focus: summary.focusScore,
//         type: 'actual',
//       };
//     });
//   }

//   private categorizeAlerts(alerts: MentalHealthAlert[]) {
//     return {
//       critical: alerts.filter(a => a.severity === 'critical' || a.severity === 'emergency'),
//       warning: alerts.filter(a => a.severity === 'warning'),
//       info: alerts.filter(a => a.severity === 'info'),
//     };
//   }

//   private calculateCurrentMood(sessions: EmotionSession[]): number {
//     const recent = sessions.slice(-3);
//     if (recent.length === 0) return 50;

//     const summaries = recent.map(s => s.summary).filter(s => s !== null);
//     if (summaries.length === 0) return 50;

//     const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
//     return avgMentalHealth;
//   }

//   private calculateCurrentFocus(sessions: EmotionSession[]): number {
//     const recent = sessions.slice(-3);
//     if (recent.length === 0) return 50;

//     const summaries = recent.map(s => s.summary).filter(s => s !== null);
//     if (summaries.length === 0) return 50;

//     const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
//     return avgFocus;
//   }

//   private calculatePercentile(sortedArray: number[], value: number): number {
//     const index = sortedArray.findIndex(v => v >= value);
//     if (index === -1) return 100;
//     return Math.round((index / sortedArray.length) * 100);
//   }
// }









// ============================================================================
// FIXED: mental-health-dashboard.service.ts
// ============================================================================
// Changes:
// 1. COMPLETELY REWRITTEN prediction algorithm using Exponential Smoothing
// 2. Fixed risk score calculation to be consistent across dashboard
// 3. Removed excessive damping that made predictions too conservative
// 4. Added proper confidence intervals based on data quality
// 5. Fixed historical data calculation
// 6. Improved risk factor identification
// ============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { MentalHealthAlert, AlertStatus } from '../entities/Mentals-healths-alert.entity';
import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
import { InterventionLog, InterventionStatus } from '../entities/Intervention-log.entity';
import { RiskProfileService } from './Risk-profile.service';
import { AlertDetectionService } from './Alert_detection.service';
import { InterventionService } from './Intervention.service';

@Injectable()
export class MentalHealthDashboardService {
  private readonly logger = new Logger(MentalHealthDashboardService.name);

  // ============================================================================
  // PREDICTION PARAMETERS
  // ============================================================================
  private readonly PREDICTION_CONFIG = {
    // Exponential Smoothing parameters
    ALPHA_RISK: 0.3,           // Smoothing for risk score (0.3 = 30% recent, 70% history)
    ALPHA_MOOD: 0.4,           // Smoothing for mood (slightly more reactive)
    ALPHA_STRESS: 0.35,        // Smoothing for stress
    ALPHA_FOCUS: 0.35,         // Smoothing for focus
    
    // Confidence decay
    BASE_CONFIDENCE: 90,       // Starting confidence
    CONFIDENCE_DECAY: 3,       // Decrease per day
    MIN_CONFIDENCE: 40,        // Minimum confidence
    
    // Data quality thresholds
    MIN_SESSIONS: 3,           // Minimum sessions needed
    OPTIMAL_SESSIONS: 10,      // Optimal number for predictions
  };

  constructor(
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepo: Repository<EmotionSessionSummary>,
    @InjectRepository(MentalHealthAlert, 'emotionDB')
    private readonly alertRepo: Repository<MentalHealthAlert>,
    @InjectRepository(MentalHealthRiskProfile, 'emotionDB')
    private readonly profileRepo: Repository<MentalHealthRiskProfile>,
    @InjectRepository(InterventionLog, 'emotionDB')
    private readonly interventionRepo: Repository<InterventionLog>,
    private readonly riskProfileService: RiskProfileService,
    private readonly alertDetectionService: AlertDetectionService,
    private readonly interventionService: InterventionService,
  ) {}

  /**
   * ============================================================================
   * 1. DASHBOARD OVERVIEW
   * ============================================================================
   */
  async getDashboardOverview(userId: string) {
    this.logger.log(`Getting dashboard overview for user ${userId}`);

    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      riskProfile,
      sessions30d,
      activeAlerts,
      recentInterventions,
      predictions,
    ] = await Promise.all([
      this.profileRepo.findOne({ where: { userId } }),
      this.sessionRepo.find({
        where: {
          userId,
          status: SessionStatus.COMPLETED,
          startedAt: MoreThan(last30Days),
        },
        relations: ['summary'],
        order: { startedAt: 'ASC' },
      }),
      this.alertRepo.find({
        where: {
          userId,
          status: AlertStatus.ACTIVE,
        },
        order: { severity: 'DESC', detectedAt: 'DESC' },
      }),
      this.interventionRepo.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 10,
      }),
      this.calculatePredictionsFixed(userId, 14),
    ]);

    const historical = await this.buildHistoricalDataFixed(sessions30d);
    const alertCategories = this.categorizeAlerts(activeAlerts);

    const currentRiskScore = riskProfile?.riskScore || 0;
    const currentMood = this.calculateCurrentMood(sessions30d);
    const currentStress = riskProfile?.stressRisk || 0;
    const currentFocus = this.calculateCurrentFocus(sessions30d);

    return {
      current: {
        riskScore: Number(currentRiskScore.toFixed(1)),
        mood: Number(currentMood.toFixed(1)),
        stress: Number(currentStress.toFixed(1)),
        focus: Number(currentFocus.toFixed(1)),
        timestamp: now.toISOString(),
      },
      historical,
      predictions,
      thresholds: {
        warning: 60,
        danger: 75,
      },
      trends: {
        week: {
          change: riskProfile?.mentalHealthTrend7d || 0,
          direction: (riskProfile?.mentalHealthTrend7d || 0) > 0 ? 'up' : 'down',
        },
        month: {
          change: riskProfile?.mentalHealthTrend30d || 0,
          direction: (riskProfile?.mentalHealthTrend30d || 0) > 0 ? 'up' : 'down',
        },
      },
      riskProfile: riskProfile ? {
        level: riskProfile.overallRiskLevel,
        score: Number(riskProfile.riskScore.toFixed(1)),
        components: {
          stress: Number(riskProfile.stressRisk.toFixed(1)),
          burnout: Number(riskProfile.burnoutRisk.toFixed(1)),
          engagement: Number(riskProfile.engagementRisk.toFixed(1)),
          stability: Number(riskProfile.stabilityRisk.toFixed(1)),
        },
        trends: {
          mentalHealth7d: Number(riskProfile.mentalHealthTrend7d.toFixed(1)),
          mentalHealth30d: Number(riskProfile.mentalHealthTrend30d.toFixed(1)),
          focus7d: Number(riskProfile.focusTrend7d.toFixed(1)),
          stress7d: Number(riskProfile.stressTrend7d.toFixed(1)),
        },
        activity: {
          sessionsLast7d: riskProfile.sessionsLast7d,
          sessionsLast30d: riskProfile.sessionsLast30d,
          avgSessionMinutes: Number(riskProfile.avgSessionDurationMinutes.toFixed(1)),
          abandonedRate: Number(riskProfile.abandonedSessionsRate),
        },
        flags: {
          consistentStruggle: riskProfile.hasConsistentStruggle,
          decliningPattern: riskProfile.hasDecliningPattern,
          irregularSchedule: riskProfile.hasIrregularSchedule,
          excessiveStudy: riskProfile.hasExcessiveStudy,
        },
        interventionNeeded: riskProfile.interventionNeeded,
        recommendations: riskProfile.activeRecommendations || [],
      } : null,
      activeAlerts: {
        count: activeAlerts.length,
        critical: alertCategories.critical.length,
        warning: alertCategories.warning.length,
        info: alertCategories.info.length,
        alerts: activeAlerts.map(a => ({
          id: a.id,
          type: a.alertType,
          severity: a.severity,
          status: a.status,
          message: a.message,
          riskScore: a.riskScore,
          detectedAt: a.detectedAt,
          recommendations: a.recommendations,
        })),
      },
      recentInterventions: recentInterventions.map(i => ({
        id: i.id,
        alertId: i.alertId,
        type: i.interventionType,
        status: i.status,
        message: i.message,
        content: i.content,
        createdAt: i.createdAt,
        viewedAt: i.viewedAt,
        effectivenessRating: i.effectivenessRating,
      })),
    };
  }

  /**
   * ============================================================================
   * 2. PREDICTIONS - COMPLETELY REWRITTEN
   * ============================================================================
   * Using Exponential Smoothing instead of Linear Regression
   * This is more appropriate for time series with trends and volatility
   */
  async getPredictions(userId: string, days: number = 14) {
    return this.calculatePredictionsFixed(userId, days);
  }

  /**
   * ✅ FIXED: Prediction using Exponential Smoothing
   * 
   * Why this approach:
   * - Linear regression assumes constant trend (unrealistic for mental health)
   * - Exponential smoothing adapts to recent changes while considering history
   * - Better for handling volatility and sudden changes
   * - Used in clinical psychology for mood tracking
   */
  private async calculatePredictionsFixed(userId: string, days: number) {
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: MoreThan(last30Days),
      },
      relations: ['summary'],
      order: { startedAt: 'ASC' },
    });

    if (sessions.length < this.PREDICTION_CONFIG.MIN_SESSIONS) {
      return [];
    }

    const summaries = sessions.map(s => s.summary).filter(s => s !== null);

    // ========================================
    // 1. CALCULATE HISTORICAL RISK SCORES
    // ========================================
    const historicalData = summaries.map((s) => {
      // ✅ CONSISTENT FORMULA (same as buildHistoricalDataFixed)
      const riskScore = this.calculateRiskScoreFromSummary(s);
      
      return {
        mentalHealth: s.mentalHealthScore,
        stress: s.stressScore,
        focus: s.focusScore,
        riskScore,
      };
    });

    // ========================================
    // 2. GET CURRENT STATE
    // ========================================
    const riskProfile = await this.profileRepo.findOne({ where: { userId } });
    const currentRiskScore = riskProfile?.riskScore || historicalData[historicalData.length - 1]?.riskScore || 50;
    const currentMood = historicalData[historicalData.length - 1]?.mentalHealth || 50;
    const currentStress = historicalData[historicalData.length - 1]?.stress || 50;
    const currentFocus = historicalData[historicalData.length - 1]?.focus || 50;

    // ========================================
    // 3. CALCULATE TRENDS (Exponential Smoothing)
    // ========================================
    const trendRisk = this.calculateExponentialTrend(
      historicalData.map(d => d.riskScore),
      this.PREDICTION_CONFIG.ALPHA_RISK,
    );
    
    const trendMood = this.calculateExponentialTrend(
      historicalData.map(d => d.mentalHealth),
      this.PREDICTION_CONFIG.ALPHA_MOOD,
    );
    
    const trendStress = this.calculateExponentialTrend(
      historicalData.map(d => d.stress),
      this.PREDICTION_CONFIG.ALPHA_STRESS,
    );
    
    const trendFocus = this.calculateExponentialTrend(
      historicalData.map(d => d.focus),
      this.PREDICTION_CONFIG.ALPHA_FOCUS,
    );

    // ========================================
    // 4. GENERATE PREDICTIONS
    // ========================================
    const predictions = [];
    
    // Starting points
    let lastRisk = currentRiskScore;
    let lastMood = currentMood;
    let lastStress = currentStress;
    let lastFocus = currentFocus;

    for (let i = 1; i <= days; i++) {
      const futureDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);

      // ✅ EXPONENTIAL SMOOTHING FORECAST
      // Formula: F(t+1) = F(t) + trend * decay
      const decayFactor = Math.exp(-i / 7); // Decay over 7 days

      const predictedRisk = this.clamp(
        lastRisk + trendRisk * decayFactor,
        0,
        100,
      );

      const predictedMood = this.clamp(
        lastMood + trendMood * decayFactor,
        0,
        100,
      );

      const predictedStress = this.clamp(
        lastStress + trendStress * decayFactor,
        0,
        100,
      );

      const predictedFocus = this.clamp(
        lastFocus + trendFocus * decayFactor,
        0,
        100,
      );

      // ✅ CONFIDENCE CALCULATION
      // Based on: data quantity, recency, volatility
      const dataQuality = Math.min(sessions.length / this.PREDICTION_CONFIG.OPTIMAL_SESSIONS, 1);
      const recencyFactor = 1 - (i / days) * 0.5; // Closer predictions more confident
      
      const confidence = Math.max(
        this.PREDICTION_CONFIG.MIN_CONFIDENCE,
        this.PREDICTION_CONFIG.BASE_CONFIDENCE * dataQuality * recencyFactor - i * this.PREDICTION_CONFIG.CONFIDENCE_DECAY,
      );

      // ✅ RISK FACTORS (context-aware)
      const factors = this.identifyRiskFactorsFixed(sessions, i, {
        predictedRisk,
        predictedMood,
        predictedStress,
        predictedFocus,
      });

      predictions.push({
        date: futureDate.toISOString().split('T')[0],
        riskScore: Number(predictedRisk.toFixed(1)),
        mood: Number(predictedMood.toFixed(1)),
        stress: Number(predictedStress.toFixed(1)),
        focus: Number(predictedFocus.toFixed(1)),
        confidence: Math.round(confidence),
        factors,
      });

      // Update for next iteration
      lastRisk = predictedRisk;
      lastMood = predictedMood;
      lastStress = predictedStress;
      lastFocus = predictedFocus;
    }

    this.logger.log(
      `✅ Generated ${predictions.length} predictions | Current risk: ${currentRiskScore.toFixed(1)} | Trend: ${trendRisk.toFixed(2)}`,
    );

    return predictions;
  }

  /**
   * ✅ NEW: Calculate exponential trend
   */
  private calculateExponentialTrend(values: number[], alpha: number): number {
    if (values.length < 2) return 0;

    // Calculate exponentially weighted moving average (EWMA)
    let ewma = values[0];
    const ewmaHistory = [ewma];

    for (let i = 1; i < values.length; i++) {
      ewma = alpha * values[i] + (1 - alpha) * ewma;
      ewmaHistory.push(ewma);
    }

    // Trend = average change in EWMA
    const changes = [];
    for (let i = 1; i < ewmaHistory.length; i++) {
      changes.push(ewmaHistory[i] - ewmaHistory[i - 1]);
    }

    const avgChange = changes.reduce((sum, c) => sum + c, 0) / changes.length;

    return avgChange;
  }

  /**
   * ✅ FIXED: Calculate risk score from summary (CONSISTENT FORMULA)
   */
  private calculateRiskScoreFromSummary(summary: EmotionSessionSummary): number {
    // Formula matching Risk Profile Service:
    // Risk = weighted combination of stress, mental health, focus, volatility
    
    const stressComponent = summary.stressScore * 0.30;
    const mentalHealthComponent = (100 - summary.mentalHealthScore) * 0.30;
    const focusComponent = (100 - summary.focusScore) * 0.20;
    const volatilityComponent = Number(summary.emotionalVolatility) * 100 * 0.20;

    const riskScore = 
      stressComponent +
      mentalHealthComponent +
      focusComponent +
      volatilityComponent;

    return Math.max(0, Math.min(100, riskScore));
  }

  /**
   * ✅ FIXED: Identify risk factors
   */
  private identifyRiskFactorsFixed(
    sessions: EmotionSession[],
    daysAhead: number,
    predicted: {
      predictedRisk: number;
      predictedMood: number;
      predictedStress: number;
      predictedFocus: number;
    },
  ): string[] {
    const factors: string[] = [];

    const recentSessions = sessions.slice(-7);
    const summaries = recentSessions.map((s) => s.summary).filter((s) => s !== null);

    if (summaries.length === 0) return ['dựa trên dữ liệu hạn chế'];

    // ========================================
    // Recent patterns
    // ========================================
    const avgStress =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
    const avgMentalHealth =
      summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
    const avgFocus =
      summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;

    if (avgStress > 70) {
      factors.push('stress hiện tại cao');
    } else if (avgStress > 60) {
      factors.push('stress tăng dần');
    }

    if (avgMentalHealth < 35) {
      factors.push('sức khỏe tinh thần yếu');
    } else if (avgMentalHealth < 50) {
      factors.push('sức khỏe tinh thần giảm');
    }

    if (avgFocus < 35) {
      factors.push('khó tập trung');
    }

    const negativeCount = summaries.filter(
      (s) => s.dominantEmotion === 'negative',
    ).length;
    if (negativeCount >= 5) {
      factors.push('nhiều phiên học khó khăn');
    } else if (negativeCount >= 3) {
      factors.push('gặp khó khăn gần đây');
    }

    // ========================================
    // Predicted state
    // ========================================
    if (predicted.predictedRisk > 75) {
      factors.push('dự báo nguy cơ cao');
    }

    if (predicted.predictedStress > 70) {
      factors.push('stress dự kiến tăng');
    }

    if (predicted.predictedMood < 40) {
      factors.push('mood dự kiến thấp');
    }

    // ========================================
    // Temporal factors
    // ========================================
    if (daysAhead === 7 || daysAhead === 14) {
      factors.push('thời điểm thường có deadline');
    }

    if (factors.length === 0) {
      factors.push('dựa trên xu hướng hiện tại');
    }

    return factors;
  }

  /**
   * ============================================================================
   * 3. REAL-TIME METRICS
   * ============================================================================
   */
  async getRealtimeMetrics(userId: string) {
    const now = new Date();

    const recentSession = await this.sessionRepo.findOne({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
      },
      relations: ['summary', 'snapshots'],
      order: { startedAt: 'DESC' },
    });

    if (!recentSession) {
      return {
        focus: { value: 0, trend: 'stable', lastUpdate: null },
        stress: { value: 0, trend: 'stable', lastUpdate: null },
        mood: { value: 0, trend: 'stable', lastUpdate: null },
        alerts: [],
      };
    }

    const recentSnapshots = recentSession.snapshots?.slice(-20) || [];
    
    let currentFocus = 0;
    let currentStress = 0;
    let currentMood = 50;

    if (recentSnapshots.length > 0) {
      const avgConfidence = recentSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / recentSnapshots.length;
      const avgStability = recentSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / recentSnapshots.length;
      
      currentFocus = Math.round(((avgConfidence + avgStability) / 2) * 100);
      
      const positiveCount = recentSnapshots.filter(s => s.emotion === 'positive').length;
      const negativeCount = recentSnapshots.filter(s => s.emotion === 'negative').length;
      
      currentStress = Math.round((negativeCount / recentSnapshots.length) * 100);
      currentMood = Math.round(((positiveCount - negativeCount) / recentSnapshots.length + 1) * 50);
    }

    const previousSnapshots = recentSession.snapshots?.slice(-40, -20) || [];
    let focusTrend = 'stable';
    let stressTrend = 'stable';
    let moodTrend = 'stable';

    if (previousSnapshots.length >= 10) {
      const prevAvgConf = previousSnapshots.reduce((sum, s) => sum + Number(s.confidence), 0) / previousSnapshots.length;
      const prevAvgStab = previousSnapshots.reduce((sum, s) => sum + Number(s.stability), 0) / previousSnapshots.length;
      const prevFocus = ((prevAvgConf + prevAvgStab) / 2) * 100;
      
      const focusDiff = currentFocus - prevFocus;
      if (focusDiff > 10) focusTrend = 'up';
      else if (focusDiff < -10) focusTrend = 'down';
    }

    const immediateAlerts = [];
    if (currentStress > 75) {
      immediateAlerts.push({
        type: 'stress_spike',
        severity: 'warning',
        message: `Stress cao (${currentStress}%)`,
        suggestedAction: 'take_break',
      });
    }

    return {
      focus: { 
        value: currentFocus, 
        trend: focusTrend, 
        lastUpdate: now.toISOString() 
      },
      stress: { 
        value: currentStress, 
        trend: stressTrend, 
        lastUpdate: now.toISOString() 
      },
      mood: { 
        value: currentMood, 
        trend: moodTrend, 
        lastUpdate: now.toISOString() 
      },
      alerts: immediateAlerts,
    };
  }

  /**
   * ============================================================================
   * 4. BENCHMARK COMPARISON
   * ============================================================================
   */
  async getBenchmarkComparison(userId: string) {
    const userProfile = await this.profileRepo.findOne({ where: { userId } });

    if (!userProfile) {
      return null;
    }

    const allProfiles = await this.profileRepo.find({
      order: { riskScore: 'ASC' },
    });

    if (allProfiles.length < 10) {
      return null;
    }

    const riskScores = allProfiles.map(p => Number(p.riskScore)).sort((a, b) => a - b);
    const studyHours = allProfiles.map(p => p.sessionsLast30d * Number(p.avgSessionDurationMinutes) / 60).sort((a, b) => a - b);
    const burnoutScores = allProfiles.map(p => Number(p.burnoutRisk)).sort((a, b) => a - b);

    const userRiskScore = Number(userProfile.riskScore);
    const userStudyHours = userProfile.sessionsLast30d * Number(userProfile.avgSessionDurationMinutes) / 60;
    const userBurnoutRisk = Number(userProfile.burnoutRisk);

    const riskPercentile = this.calculatePercentile(riskScores, userRiskScore);
    const studyPercentile = this.calculatePercentile(studyHours, userStudyHours);
    const burnoutPercentile = this.calculatePercentile(burnoutScores, userBurnoutRisk);

    const avgRiskScore = riskScores.reduce((sum, s) => sum + s, 0) / riskScores.length;
    const avgStudyHours = studyHours.reduce((sum, s) => sum + s, 0) / studyHours.length;
    const avgBurnout = burnoutScores.reduce((sum, s) => sum + s, 0) / burnoutScores.length;

    const insights: string[] = [];

    if (userRiskScore > avgRiskScore * 1.2) {
      insights.push(`Risk score cao hơn ${Math.round((userRiskScore / avgRiskScore - 1) * 100)}% so với trung bình`);
    }

    if (userStudyHours > avgStudyHours * 1.2) {
      insights.push(`Bạn đang học nhiều hơn ${Math.round((userStudyHours / avgStudyHours - 1) * 100)}% so với người khác`);
    }

    if (riskPercentile > 75) {
      insights.push('Risk score cao hơn 75% người dùng - cần chú ý');
    }

    return {
      user: {
        riskScore: userRiskScore,
        studyHours: Number(userStudyHours.toFixed(1)),
        burnoutRisk: userBurnoutRisk,
      },
      benchmark: {
        riskScore: { 
          avg: Number(avgRiskScore.toFixed(1)), 
          percentile: riskPercentile 
        },
        studyHours: { 
          avg: Number(avgStudyHours.toFixed(1)), 
          percentile: studyPercentile 
        },
        burnoutRisk: { 
          avg: Number(avgBurnout.toFixed(1)), 
          percentile: burnoutPercentile 
        },
      },
      insights,
    };
  }

  /**
   * ============================================================================
   * HELPER METHODS
   * ============================================================================
   */

  /**
   * ✅ FIXED: Build historical data with consistent formula
   */
  private async buildHistoricalDataFixed(sessions: EmotionSession[]) {
    return sessions.map(session => {
      const summary = session.summary;
      
      if (!summary) {
        return {
          date: session.startedAt.toISOString().split('T')[0],
          riskScore: 0,
          mood: 50,
          type: 'actual',
        };
      }

      // ✅ CONSISTENT FORMULA
      const riskScore = this.calculateRiskScoreFromSummary(summary);

      return {
        date: session.startedAt.toISOString().split('T')[0],
        riskScore: Number(riskScore.toFixed(1)),
        mood: summary.mentalHealthScore,
        stress: summary.stressScore,
        focus: summary.focusScore,
        type: 'actual',
      };
    });
  }

  private categorizeAlerts(alerts: MentalHealthAlert[]) {
    return {
      critical: alerts.filter(a => a.severity === 'critical' || a.severity === 'emergency'),
      warning: alerts.filter(a => a.severity === 'warning'),
      info: alerts.filter(a => a.severity === 'info'),
    };
  }

  private calculateCurrentMood(sessions: EmotionSession[]): number {
    const recent = sessions.slice(-3);
    if (recent.length === 0) return 50;

    const summaries = recent.map(s => s.summary).filter(s => s !== null);
    if (summaries.length === 0) return 50;

    const avgMentalHealth = summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) / summaries.length;
    return avgMentalHealth;
  }

  private calculateCurrentFocus(sessions: EmotionSession[]): number {
    const recent = sessions.slice(-3);
    if (recent.length === 0) return 50;

    const summaries = recent.map(s => s.summary).filter(s => s !== null);
    if (summaries.length === 0) return 50;

    const avgFocus = summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length;
    return avgFocus;
  }

  private calculatePercentile(sortedArray: number[], value: number): number {
    const index = sortedArray.findIndex(v => v >= value);
    if (index === -1) return 100;
    return Math.round((index / sortedArray.length) * 100);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }
}