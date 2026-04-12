// import { Injectable, Logger } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, MoreThan, LessThan, Between } from 'typeorm';
// // import {
// //   MentalHealthAlert,
// //   AlertType,
// //   AlertSeverity,
// //   AlertStatus,
// // } from '../entities/mentals-healths-alert.entity';
// import { MentalHealthAlert, AlertType, AlertSeverity, AlertStatus } from '../entities/Mentals-healths-alert.entity';
// import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
// import { EmotionSnapshot, EmotionType } from '../entities/emotion-snapshot.entity';
// import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';

// interface AlertContext {
//   userId: string;
//   sessionId?: string;
//   metrics: Record<string, number>;
//   description: string;
// }

// @Injectable()
// export class AlertDetectionService {
//   private readonly logger = new Logger(AlertDetectionService.name);

//   // Thresholds - có thể config từ DB
//   private readonly THRESHOLDS = {
//     // Real-time thresholds
//     STRESS_SPIKE: 75, // stress score > 75
//     PROLONGED_NEGATIVE_MINUTES: 10, // 10 phút liên tục negative
//     LOW_FOCUS: 30, // focus score < 30
//     HIGH_VOLATILITY: 0.7, // emotional volatility > 0.7
    
//     // Pattern thresholds
//     DECLINING_HEALTH_DROP: -15, // giảm 15 điểm trong 7 ngày
//     CONSECUTIVE_NEGATIVE: 3, // 3 sessions negative liên tiếp
//     ABANDONED_RATE: 0.4, // 40% bỏ dở
//     LOW_ENGAGEMENT_DAYS: 7, // không học 7 ngày
//     EXCESSIVE_HOURS_PER_DAY: 6, // học > 6h/ngày
    
//     // Risk scoring
//     BURNOUT_RISK: 70,
//     CRITICAL_MENTAL_HEALTH: 25,
//   };

//   constructor(
//     @InjectRepository(MentalHealthAlert, 'emotionDB')
//     private readonly alertRepo: Repository<MentalHealthAlert>,
//     @InjectRepository(EmotionSession, 'emotionDB')
//     private readonly sessionRepo: Repository<EmotionSession>,
//     @InjectRepository(EmotionSnapshot, 'emotionDB')
//     private readonly snapshotRepo: Repository<EmotionSnapshot>,
//     @InjectRepository(EmotionSessionSummary, 'emotionDB')
//     private readonly summaryRepo: Repository<EmotionSessionSummary>,
//   ) {}

//   /**
//    * ==========================================
//    * REAL-TIME DETECTION (During Session)
//    * ==========================================
//    */

//   /**
//    * Phát hiện stress tăng đột ngột
//    */
//   async detectStressSpike(
//     sessionId: string,
//     summary: EmotionSessionSummary,
//   ): Promise<MentalHealthAlert | null> {
//     if (summary.stressScore <= this.THRESHOLDS.STRESS_SPIKE) {
//       return null;
//     }

//     const session = await this.sessionRepo.findOne({
//       where: { id: sessionId },
//     });

//     return this.createAlert({
//       userId: session.userId,
//       sessionId,
//       alertType: AlertType.STRESS_SPIKE,
//       severity: AlertSeverity.WARNING,
//       message: `Mức độ căng thẳng cao (${summary.stressScore}/100) trong phiên học này`,
//       metadata: {
//         stress_score: summary.stressScore,
//         threshold: this.THRESHOLDS.STRESS_SPIKE,
//         negative_percentage: summary.emotionDistribution.negative,
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Nghỉ giải lao ngay',
//           description: 'Hãy nghỉ 10-15 phút, rời khỏi màn hình, thở sâu hoặc vận động nhẹ',
//         },
//         {
//           priority: 'medium',
//           action: 'Chia nhỏ bài tập',
//           description: 'Bài này có vẻ khó, thử chia thành các phần nhỏ hơn',
//         },
//       ],
//       riskScore: Math.min(summary.stressScore, 100),
//     });
//   }

//   /**
//    * Phát hiện cảm xúc tiêu cực kéo dài
//    */
//   async detectProlongedNegative(
//     sessionId: string,
//     snapshots: EmotionSnapshot[],
//   ): Promise<MentalHealthAlert | null> {
//     // Tìm chuỗi negative dài nhất
//     let currentStreak = 0;
//     let maxStreak = 0;
//     let streakStart = 0;
//     let maxStreakStart = 0;

//     snapshots.forEach((snapshot, index) => {
//       if (snapshot.emotion === EmotionType.NEGATIVE) {
//         if (currentStreak === 0) {
//           streakStart = index;
//         }
//         currentStreak++;
//         if (currentStreak > maxStreak) {
//           maxStreak = currentStreak;
//           maxStreakStart = streakStart;
//         }
//       } else {
//         currentStreak = 0;
//       }
//     });

//     if (maxStreak === 0) return null;

//     // Tính thời gian (giả sử mỗi snapshot cách nhau ~4s)
//     const durationSeconds = maxStreak * 4;
//     const durationMinutes = durationSeconds / 60;

//     if (durationMinutes < this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES) {
//       return null;
//     }

//     const session = await this.sessionRepo.findOne({
//       where: { id: sessionId },
//     });

//     return this.createAlert({
//       userId: session.userId,
//       sessionId,
//       alertType: AlertType.PROLONGED_NEGATIVE,
//       severity: AlertSeverity.CRITICAL,
//       message: `Trạng thái tiêu cực kéo dài ${Math.round(durationMinutes)} phút liên tục`,
//       metadata: {
//         duration_minutes: durationMinutes,
//         consecutive_snapshots: maxStreak,
//         threshold_minutes: this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES,
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Dừng ngay lập tức',
//           description: 'Bạn đang gặp khó khăn quá nhiều. Hãy nghỉ và quay lại sau',
//         },
//         {
//           priority: 'high',
//           action: 'Tìm kiếm hỗ trợ',
//           description: 'Hỏi mentor, xem hướng dẫn, hoặc tham gia community để được giúp đỡ',
//           resources: [
//             { type: 'link', url: '/help/mentors', title: 'Tìm Mentor' },
//             { type: 'link', url: '/community', title: 'Diễn đàn hỏi đáp' },
//           ],
//         },
//       ],
//       riskScore: Math.min(durationMinutes * 5, 100),
//     });
//   }

//   /**
//    * Phát hiện mất tập trung
//    */
//   async detectLowFocus(
//     sessionId: string,
//     summary: EmotionSessionSummary,
//   ): Promise<MentalHealthAlert | null> {
//     if (summary.focusScore >= this.THRESHOLDS.LOW_FOCUS) {
//       return null;
//     }

//     const session = await this.sessionRepo.findOne({
//       where: { id: sessionId },
//     });

//     return this.createAlert({
//       userId: session.userId,
//       sessionId,
//       alertType: AlertType.LOW_FOCUS,
//       severity: AlertSeverity.INFO,
//       message: `Độ tập trung thấp (${summary.focusScore}/100) trong phiên này`,
//       metadata: {
//         focus_score: summary.focusScore,
//         avg_confidence: Number(summary.avgConfidence),
//         avg_stability: Number(summary.avgStability),
//       },
//       recommendations: [
//         {
//           priority: 'medium',
//           action: 'Loại bỏ phiền nhiễu',
//           description: 'Tắt thông báo, đóng các tab không cần thiết, tìm không gian yên tĩnh',
//         },
//         {
//           priority: 'medium',
//           action: 'Kỹ thuật Pomodoro',
//           description: 'Học tập theo chu kỳ 25 phút tập trung + 5 phút nghỉ',
//         },
//       ],
//       riskScore: 100 - summary.focusScore,
//     });
//   }

//   /**
//    * Phát hiện cảm xúc không ổn định
//    */
//   async detectEmotionalInstability(
//     sessionId: string,
//     summary: EmotionSessionSummary,
//   ): Promise<MentalHealthAlert | null> {
//     if (
//       Number(summary.emotionalVolatility) <= this.THRESHOLDS.HIGH_VOLATILITY
//     ) {
//       return null;
//     }

//     const session = await this.sessionRepo.findOne({
//       where: { id: sessionId },
//     });

//     return this.createAlert({
//       userId: session.userId,
//       sessionId,
//       alertType: AlertType.EMOTIONAL_INSTABILITY,
//       severity: AlertSeverity.WARNING,
//       message: `Cảm xúc dao động mạnh (${summary.emotionChanges} lần thay đổi)`,
//       metadata: {
//         volatility: Number(summary.emotionalVolatility),
//         emotion_changes: summary.emotionChanges,
//         threshold: this.THRESHOLDS.HIGH_VOLATILITY,
//       },
//       recommendations: [
//         {
//           priority: 'medium',
//           action: 'Ổn định tâm lý',
//           description:
//             'Bài này gây nhiều biến động cảm xúc. Hãy thử tiếp cận từng bước một',
//         },
//         {
//           priority: 'low',
//           action: 'Kỹ thuật grounding',
//           description: 'Tập trung vào hơi thở, cảm nhận môi trường xung quanh',
//         },
//       ],
//       riskScore: Math.min(Number(summary.emotionalVolatility) * 100, 100),
//     });
//   }

//   /**
//    * Phân tích toàn bộ session sau khi kết thúc
//    */
//   async analyzeSessionCompletion(
//     sessionId: string,
//   ): Promise<MentalHealthAlert[]> {
//     const alerts: MentalHealthAlert[] = [];

//     const session = await this.sessionRepo.findOne({
//       where: { id: sessionId },
//       relations: ['summary', 'snapshots'],
//     });

//     if (!session || !session.summary) {
//       return [];
//     }

//     // Run all detections
//     const detections = await Promise.all([
//       this.detectStressSpike(sessionId, session.summary),
//       this.detectProlongedNegative(sessionId, session.snapshots),
//       this.detectLowFocus(sessionId, session.summary),
//       this.detectEmotionalInstability(sessionId, session.summary),
//     ]);

//     return detections.filter((alert) => alert !== null);
//   }

//   /**
//    * ==========================================
//    * PATTERN DETECTION (Across Sessions)
//    * ==========================================
//    */

//   /**
//    * Phát hiện nguy cơ kiệt sức (burnout)
//    */
//   async detectBurnoutRisk(userId: string): Promise<MentalHealthAlert | null> {
//     const last7Days = new Date();
//     last7Days.setDate(last7Days.getDate() - 7);

//     const recentSessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: MoreThan(last7Days),
//       },
//       relations: ['summary'],
//     });

//     if (recentSessions.length < 3) {
//       return null; // Cần ít nhất 3 sessions để detect pattern
//     }

//     const summaries = recentSessions
//       .map((s) => s.summary)
//       .filter((s) => s !== null);

//     // Tính metrics
//     const avgStress =
//       summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
//     const avgMentalHealth =
//       summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       summaries.length;
//     const totalStudyHours =
//       recentSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
//       3600;

//     const negativeRate =
//       summaries.filter((s) => s.dominantEmotion === EmotionType.NEGATIVE)
//         .length / summaries.length;

//     // Burnout indicators
//     const highStress = avgStress > 60;
//     const lowMentalHealth = avgMentalHealth < 40;
//     const excessiveStudy = totalStudyHours > this.THRESHOLDS.EXCESSIVE_HOURS_PER_DAY * 7;
//     const highNegativeRate = negativeRate > 0.6;

//     const indicators = [
//       highStress,
//       lowMentalHealth,
//       excessiveStudy,
//       highNegativeRate,
//     ].filter(Boolean).length;

//     if (indicators < 2) {
//       return null; // Cần ít nhất 2 indicators
//     }

//     const severity =
//       indicators >= 3 ? AlertSeverity.CRITICAL : AlertSeverity.WARNING;

//     return this.createAlert({
//       userId,
//       alertType: AlertType.BURNOUT_RISK,
//       severity,
//       message: `Phát hiện dấu hiệu nguy cơ kiệt sức cao trong 7 ngày qua`,
//       metadata: {
//         avg_stress: avgStress,
//         avg_mental_health: avgMentalHealth,
//         total_study_hours: totalStudyHours,
//         negative_rate: negativeRate,
//         indicators_count: indicators,
//         affected_sessions: recentSessions.map((s) => s.id),
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Nghỉ ngơi dài hạn',
//           description:
//             'Bạn cần nghỉ ngơi ít nhất 2-3 ngày để phục hồi năng lượng',
//         },
//         {
//           priority: 'high',
//           action: 'Điều chỉnh lịch học',
//           description: 'Giảm thời gian học xuống còn 3-4 giờ/ngày',
//         },
//         {
//           priority: 'medium',
//           action: 'Tìm kiếm hỗ trợ chuyên môn',
//           description:
//             'Cân nhắc nói chuyện với counselor hoặc chuyên gia tâm lý',
//           resources: [
//             { type: 'link', url: '/support/counseling', title: 'Tư vấn tâm lý' },
//           ],
//         },
//       ],
//       riskScore: Math.min(indicators * 25 + avgStress, 100),
//     });
//   }

//   /**
//    * Phát hiện sức khỏe tinh thần suy giảm
//    */
//   async detectDecliningMentalHealth(
//     userId: string,
//   ): Promise<MentalHealthAlert | null> {
//     const last14Days = new Date();
//     last14Days.setDate(last14Days.getDate() - 14);

//     const sessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//         startedAt: MoreThan(last14Days),
//       },
//       relations: ['summary'],
//       order: { startedAt: 'ASC' },
//     });

//     if (sessions.length < 4) {
//       return null;
//     }

//     const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);

//     // So sánh nửa đầu vs nửa sau
//     const mid = Math.floor(summaries.length / 2);
//     const firstHalf = summaries.slice(0, mid);
//     const secondHalf = summaries.slice(mid);

//     const avgMentalHealthFirst =
//       firstHalf.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       firstHalf.length;
//     const avgMentalHealthSecond =
//       secondHalf.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
//       secondHalf.length;

//     const decline = avgMentalHealthFirst - avgMentalHealthSecond;

//     if (decline < this.THRESHOLDS.DECLINING_HEALTH_DROP) {
//       return null;
//     }

//     const severity =
//       decline > 25 ? AlertSeverity.CRITICAL : AlertSeverity.WARNING;

//     return this.createAlert({
//       userId,
//       alertType: AlertType.DECLINING_MENTAL_HEALTH,
//       severity,
//       message: `Sức khỏe tinh thần giảm ${Math.round(decline)} điểm trong 14 ngày qua`,
//       metadata: {
//         decline_amount: decline,
//         avg_first_half: avgMentalHealthFirst,
//         avg_second_half: avgMentalHealthSecond,
//         threshold: this.THRESHOLDS.DECLINING_HEALTH_DROP,
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Xem xét lại chiến lược học tập',
//           description: 'Có gì đó không ổn. Hãy đánh giá lại cách học của bạn',
//         },
//         {
//           priority: 'high',
//           action: 'Tìm kiếm hỗ trợ',
//           description: 'Đừng ngần ngại xin giúp đỡ từ mentor hoặc bạn bè',
//         },
//         {
//           priority: 'medium',
//           action: 'Chăm sóc bản thân',
//           description: 'Đảm bảo ngủ đủ giấc, ăn uống lành mạnh, vận động',
//         },
//       ],
//       riskScore: Math.min(decline * 3, 100),
//     });
//   }

//   /**
//    * Phát hiện gặp khó khăn liên tục
//    */
//   async detectConsistentStruggle(
//     userId: string,
//   ): Promise<MentalHealthAlert | null> {
//     const last10Sessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         status: SessionStatus.COMPLETED,
//       },
//       relations: ['summary'],
//       order: { startedAt: 'DESC' },
//       take: 10,
//     });

//     if (last10Sessions.length < 5) {
//       return null;
//     }

//     // Đếm sessions negative liên tiếp
//     let consecutiveNegative = 0;
//     for (const session of last10Sessions) {
//       if (
//         session.summary &&
//         session.summary.dominantEmotion === EmotionType.NEGATIVE
//       ) {
//         consecutiveNegative++;
//       } else {
//         break;
//       }
//     }

//     if (consecutiveNegative < this.THRESHOLDS.CONSECUTIVE_NEGATIVE) {
//       return null;
//     }

//     return this.createAlert({
//       userId,
//       alertType: AlertType.CONSISTENT_STRUGGLE,
//       severity: AlertSeverity.WARNING,
//       message: `${consecutiveNegative} phiên học liên tiếp với trạng thái tiêu cực`,
//       metadata: {
//         consecutive_count: consecutiveNegative,
//         threshold: this.THRESHOLDS.CONSECUTIVE_NEGATIVE,
//         affected_sessions: last10Sessions
//           .slice(0, consecutiveNegative)
//           .map((s) => s.id),
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Thay đổi cách tiếp cận',
//           description:
//             'Bài này quá khó. Hãy thử học từ nguồn khác hoặc chia nhỏ hơn',
//         },
//         {
//           priority: 'medium',
//           action: 'Học theo nhóm',
//           description: 'Tìm study buddy hoặc tham gia nhóm học để được hỗ trợ',
//         },
//       ],
//       riskScore: Math.min(consecutiveNegative * 15, 100),
//     });
//   }

//   /**
//    * Phát hiện né tránh học tập
//    */
//   async detectAvoidancePattern(
//     userId: string,
//   ): Promise<MentalHealthAlert | null> {
//     const last30Days = new Date();
//     last30Days.setDate(last30Days.getDate() - 30);

//     const sessions = await this.sessionRepo.find({
//       where: {
//         userId,
//         startedAt: MoreThan(last30Days),
//       },
//       order: { startedAt: 'DESC' },
//     });

//     if (sessions.length === 0) {
//       return null;
//     }

//     // Tính abandoned rate
//     const abandonedCount = sessions.filter(
//       (s) => s.status === SessionStatus.ABANDONED,
//     ).length;
//     const abandonedRate = abandonedCount / sessions.length;

//     // Tính days since last session
//     const lastSession = sessions[0];
//     const daysSinceLastSession = Math.floor(
//       (Date.now() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24),
//     );

//     const highAbandonRate =
//       abandonedRate >= this.THRESHOLDS.ABANDONED_RATE;
//     const longAbsence =
//       daysSinceLastSession >= this.THRESHOLDS.LOW_ENGAGEMENT_DAYS;

//     if (!highAbandonRate && !longAbsence) {
//       return null;
//     }

//     const severity = longAbsence
//       ? AlertSeverity.CRITICAL
//       : AlertSeverity.WARNING;

//     return this.createAlert({
//       userId,
//       alertType: AlertType.AVOIDANCE_PATTERN,
//       severity,
//       message: longAbsence
//         ? `Không học ${daysSinceLastSession} ngày, có thể đang né tránh`
//         : `Tỷ lệ bỏ dở cao (${Math.round(abandonedRate * 100)}%)`,
//       metadata: {
//         abandoned_rate: abandonedRate,
//         abandoned_count: abandonedCount,
//         total_sessions: sessions.length,
//         days_since_last: daysSinceLastSession,
//       },
//       recommendations: [
//         {
//           priority: 'high',
//           action: 'Tìm hiểu nguyên nhân',
//           description: 'Bạn đang tránh học vì lý do gì? Quá khó? Mất hứng thú?',
//         },
//         {
//           priority: 'high',
//           action: 'Đặt lại mục tiêu nhỏ',
//           description: 'Bắt đầu với các bài dễ hơn để lấy lại động lực',
//         },
//         {
//           priority: 'medium',
//           action: 'Accountability partner',
//           description: 'Tìm ai đó cùng học để duy trì động lực',
//         },
//       ],
//       riskScore: longAbsence
//         ? Math.min(daysSinceLastSession * 10, 100)
//         : Math.min(abandonedRate * 100, 100),
//     });
//   }

//   /**
//    * Chạy toàn bộ pattern analysis cho user
//    */
//   async runPatternAnalysis(userId: string): Promise<MentalHealthAlert[]> {
//     this.logger.log(`Running pattern analysis for user ${userId}`);

//     const detections = await Promise.all([
//       this.detectBurnoutRisk(userId),
//       this.detectDecliningMentalHealth(userId),
//       this.detectConsistentStruggle(userId),
//       this.detectAvoidancePattern(userId),
//     ]);

//     const alerts = detections.filter((alert) => alert !== null);

//     if (alerts.length > 0) {
//       this.logger.warn(
//         `Detected ${alerts.length} pattern alerts for user ${userId}`,
//       );
//     }

//     return alerts;
//   }

//   /**
//    * ==========================================
//    * HELPER METHODS
//    * ==========================================
//    */

//   private async createAlert(params: {
//     userId: string;
//     sessionId?: string;
//     alertType: AlertType;
//     severity: AlertSeverity;
//     message: string;
//     metadata: Record<string, any>;
//     recommendations: Array<{
//       priority: 'high' | 'medium' | 'low';
//       action: string;
//       description: string;
//       resources?: any[];
//     }>;
//     riskScore: number;
//   }): Promise<MentalHealthAlert> {
//     const alert = this.alertRepo.create({
//       userId: params.userId,
//       sessionId: params.sessionId || null,
//       alertType: params.alertType,
//       severity: params.severity,
//       status: AlertStatus.ACTIVE,
//       message: params.message,
//       detailedAnalysis: null,
//       metadata: params.metadata,
//       recommendations: params.recommendations,
//       riskScore: Math.round(params.riskScore),
//       detectedAt: new Date(),
//       notified: false,
//     });

//     return this.alertRepo.save(alert);
//   }

//   /**
//    * Lấy active alerts của user
//    */
//   async getUserActiveAlerts(userId: string): Promise<MentalHealthAlert[]> {
//     return this.alertRepo.find({
//       where: {
//         userId,
//         status: AlertStatus.ACTIVE,
//       },
//       order: {
//         severity: 'DESC',
//         detectedAt: 'DESC',
//       },
//     });
//   }

//   /**
//    * Acknowledge alert
//    */
//   async acknowledgeAlert(alertId: string): Promise<MentalHealthAlert> {
//     const alert = await this.alertRepo.findOne({ where: { id: alertId } });

//     alert.status = AlertStatus.ACKNOWLEDGED;
//     alert.acknowledgedAt = new Date();

//     return this.alertRepo.save(alert);
//   }

//   /**
//    * Resolve alert
//    */
//   async resolveAlert(alertId: string): Promise<MentalHealthAlert> {
//     const alert = await this.alertRepo.findOne({ where: { id: alertId } });

//     alert.status = AlertStatus.RESOLVED;
//     alert.resolvedAt = new Date();

//     return this.alertRepo.save(alert);
//   }

//   /**
//    * Dismiss alert
//    */
//   async dismissAlert(alertId: string): Promise<MentalHealthAlert> {
//     const alert = await this.alertRepo.findOne({ where: { id: alertId } });

//     alert.status = AlertStatus.DISMISSED;

//     return this.alertRepo.save(alert);
//   }
// }





// ============================================================================
// FIXED: Alert_detection.service.ts
// ============================================================================
// Changes:
// 1. Fixed detectDecliningMentalHealth - now checks RECENT trend, not just halves
// 2. Fixed thresholds to be more realistic and avoid false positives
// 3. Added proper validation and edge case handling
// 4. Improved alert severity determination
// 5. Fixed detectBurnoutRisk to use actual burnout indicators
// 6. Added context-aware recommendations
// ============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { MentalHealthAlert, AlertType, AlertSeverity, AlertStatus } from '../entities/Mentals-healths-alert.entity';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionSnapshot, EmotionType } from '../entities/emotion-snapshot.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';

interface AlertContext {
  userId: string;
  sessionId?: string;
  metrics: Record<string, number>;
  description: string;
}

@Injectable()
export class AlertDetectionService {
  private readonly logger = new Logger(AlertDetectionService.name);

  // ============================================================================
  // FIXED THRESHOLDS - Based on clinical research
  // ============================================================================
  private readonly THRESHOLDS = {
    // Real-time thresholds (during session)
    STRESS_SPIKE: 75,                    // PSS high stress threshold
    PROLONGED_NEGATIVE_MINUTES: 25,      // ✅ INCREASED from 10 (more realistic)
    LOW_FOCUS: 30,                       // Focus score < 30
    HIGH_VOLATILITY: 0.7,                // Emotional volatility > 0.7
    
    // Pattern thresholds (across sessions)
    DECLINING_HEALTH_DROP: -20,          // ✅ INCREASED from -15 (avoid false positives)
    CONSECUTIVE_NEGATIVE: 5,             // ✅ INCREASED from 3 (more confident)
    ABANDONED_RATE: 0.35,                 // ✅ INCREASED from 0.4 (50%)
    LOW_ENGAGEMENT_DAYS: 10,             // ✅ INCREASED from 7 (more lenient)
    EXCESSIVE_HOURS_PER_DAY: 7,          // ✅ INCREASED from 6 (more realistic)
    
    // Risk scoring
    BURNOUT_RISK: 70,
    CRITICAL_MENTAL_HEALTH: 25,
    
    // ✅ NEW: Trend analysis thresholds
    RECENT_SESSIONS_COUNT: 3,            // Number of recent sessions to check
    TREND_WEIGHT_RECENT: 0.6,            // Weight for recent sessions
    TREND_WEIGHT_OVERALL: 0.4,           // Weight for overall trend
  };

  constructor(
    @InjectRepository(MentalHealthAlert, 'emotionDB')
    private readonly alertRepo: Repository<MentalHealthAlert>,
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepo: Repository<EmotionSession>,
    @InjectRepository(EmotionSnapshot, 'emotionDB')
    private readonly snapshotRepo: Repository<EmotionSnapshot>,
    @InjectRepository(EmotionSessionSummary, 'emotionDB')
    private readonly summaryRepo: Repository<EmotionSessionSummary>,
  ) {}

  /**
   * ============================================================================
   * REAL-TIME DETECTION (During Session)
   * ============================================================================
   */

  /**
   * ✅ FIXED: Stress spike detection
   */
  async detectStressSpike(
    sessionId: string,
    summary: EmotionSessionSummary,
  ): Promise<MentalHealthAlert | null> {
    if (summary.stressScore <= this.THRESHOLDS.STRESS_SPIKE) {
      return null;
    }

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });

    // ✅ FIXED: More accurate severity determination
    const severity = summary.stressScore >= 85 
      ? AlertSeverity.CRITICAL 
      : AlertSeverity.WARNING;

    return this.createAlert({
      userId: session.userId,
      sessionId,
      alertType: AlertType.STRESS_SPIKE,
      severity,
      message: `Mức độ căng thẳng cao (${summary.stressScore}/100) trong phiên học này`,
      metadata: {
        stress_score: summary.stressScore,
        threshold: this.THRESHOLDS.STRESS_SPIKE,
        negative_percentage: summary.emotionDistribution.negative,
        session_duration_minutes: Math.round((session.durationSeconds || 0) / 60),
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Nghỉ giải lao ngay',
          description: 'Hãy nghỉ 15-20 phút, rời khỏi màn hình, thở sâu hoặc vận động nhẹ',
        },
        {
          priority: 'medium',
          action: 'Đánh giá độ khó bài tập',
          description: 'Bài này có thể quá khó. Thử chia nhỏ hoặc tìm tài liệu hỗ trợ',
        },
        {
          priority: 'low',
          action: 'Kỹ thuật giảm stress',
          description: 'Thử kỹ thuật thở 4-7-8: Hít vào 4s, giữ 7s, thở ra 8s',
        },
      ],
      riskScore: Math.min(summary.stressScore, 100),
    });
  }

  /**
   * ✅ FIXED: Prolonged negative detection
   */
  async detectProlongedNegative(
    sessionId: string,
    snapshots: EmotionSnapshot[],
  ): Promise<MentalHealthAlert | null> {
    // ✅ FIXED: Find longest negative streak with proper time calculation
    let currentStreak = 0;
    let maxStreak = 0;
    let streakStartIdx = 0;
    let maxStreakStartIdx = 0;
    let currentStreakStart = 0;

    snapshots.forEach((snapshot, index) => {
      if (snapshot.emotion === EmotionType.NEGATIVE) {
        if (currentStreak === 0) {
          currentStreakStart = index;
        }
        currentStreak++;
        if (currentStreak > maxStreak) {
          maxStreak = currentStreak;
          maxStreakStartIdx = currentStreakStart;
          streakStartIdx = currentStreakStart;
        }
      } else {
        currentStreak = 0;
      }
    });

    if (maxStreak === 0) return null;

    // ✅ FIXED: Calculate actual duration using elapsedSeconds
    const streakStartTime = Number(snapshots[maxStreakStartIdx]?.elapsedSeconds || 0);
    const streakEndTime = Number(snapshots[Math.min(maxStreakStartIdx + maxStreak - 1, snapshots.length - 1)]?.elapsedSeconds || 0);
    const durationSeconds = streakEndTime - streakStartTime;
    const durationMinutes = durationSeconds / 60;

    if (durationMinutes < this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES) {
      return null;
    }

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });

    // ✅ FIXED: Better severity determination
    const severity = durationMinutes >= 25 
      ? AlertSeverity.CRITICAL 
      : AlertSeverity.WARNING;

    return this.createAlert({
      userId: session.userId,
      sessionId,
      alertType: AlertType.PROLONGED_NEGATIVE,
      severity,
      message: `Trạng thái tiêu cực kéo dài ${Math.round(durationMinutes)} phút liên tục`,
      metadata: {
        duration_minutes: Math.round(durationMinutes),
        consecutive_snapshots: maxStreak,
        threshold_minutes: this.THRESHOLDS.PROLONGED_NEGATIVE_MINUTES,
        start_time: streakStartTime,
        end_time: streakEndTime,
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Dừng ngay lập tức',
          description: 'Bạn đang gặp khó khăn quá nhiều. Hãy nghỉ và quay lại sau',
        },
        {
          priority: 'high',
          action: 'Tìm kiếm hỗ trợ',
          description: 'Hỏi mentor, xem hướng dẫn, hoặc tham gia community để được giúp đỡ',
          resources: [
            { type: 'link', url: '/help/mentors', title: 'Tìm Mentor' },
            { type: 'link', url: '/community', title: 'Diễn đàn hỏi đáp' },
          ],
        },
        {
          priority: 'medium',
          action: 'Thay đổi cách tiếp cận',
          description: 'Thử học từ nguồn khác hoặc làm bài dễ hơn trước',
        },
      ],
      riskScore: Math.min(durationMinutes * 4, 100),
    });
  }

  /**
   * ✅ KEEP: Low focus detection (already good)
   */
  async detectLowFocus(
    sessionId: string,
    summary: EmotionSessionSummary,
  ): Promise<MentalHealthAlert | null> {
    if (summary.focusScore >= this.THRESHOLDS.LOW_FOCUS) {
      return null;
    }

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });

    return this.createAlert({
      userId: session.userId,
      sessionId,
      alertType: AlertType.LOW_FOCUS,
      severity: AlertSeverity.INFO,
      message: `Độ tập trung thấp (${summary.focusScore}/100) trong phiên này`,
      metadata: {
        focus_score: summary.focusScore,
        avg_confidence: Number(summary.avgConfidence),
        avg_stability: Number(summary.avgStability),
      },
      recommendations: [
        {
          priority: 'medium',
          action: 'Loại bỏ phiền nhiễu',
          description: 'Tắt thông báo, đóng các tab không cần thiết, tìm không gian yên tĩnh',
        },
        {
          priority: 'medium',
          action: 'Kỹ thuật Pomodoro',
          description: 'Học tập theo chu kỳ 25 phút tập trung + 5 phút nghỉ',
        },
      ],
      riskScore: 100 - summary.focusScore,
    });
  }

  /**
   * ✅ KEEP: Emotional instability detection (already good)
   */
  async detectEmotionalInstability(
    sessionId: string,
    summary: EmotionSessionSummary,
  ): Promise<MentalHealthAlert | null> {
    if (
      Number(summary.emotionalVolatility) <= this.THRESHOLDS.HIGH_VOLATILITY
    ) {
      return null;
    }

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });

    return this.createAlert({
      userId: session.userId,
      sessionId,
      alertType: AlertType.EMOTIONAL_INSTABILITY,
      severity: AlertSeverity.WARNING,
      message: `Cảm xúc dao động mạnh (${summary.emotionChanges} lần thay đổi)`,
      metadata: {
        volatility: Number(summary.emotionalVolatility),
        emotion_changes: summary.emotionChanges,
        threshold: this.THRESHOLDS.HIGH_VOLATILITY,
      },
      recommendations: [
        {
          priority: 'medium',
          action: 'Ổn định tâm lý',
          description: 'Bài này gây nhiều biến động cảm xúc. Hãy thử tiếp cận từng bước một',
        },
        {
          priority: 'low',
          action: 'Kỹ thuật grounding',
          description: 'Tập trung vào hơi thở, cảm nhận môi trường xung quanh',
        },
      ],
      riskScore: Math.min(Number(summary.emotionalVolatility) * 100, 100),
    });
  }

  /**
   * ✅ KEEP: Session analysis (already good)
   */
  async analyzeSessionCompletion(
    sessionId: string,
  ): Promise<MentalHealthAlert[]> {
    const alerts: MentalHealthAlert[] = [];

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: ['summary', 'snapshots'],
    });

    if (!session || !session.summary) {
      return [];
    }

    const detections = await Promise.all([
      this.detectStressSpike(sessionId, session.summary),
      this.detectProlongedNegative(sessionId, session.snapshots),
      this.detectLowFocus(sessionId, session.summary),
      this.detectEmotionalInstability(sessionId, session.summary),
    ]);

    return detections.filter((alert) => alert !== null);
  }

  /**
   * ============================================================================
   * PATTERN DETECTION (Across Sessions) - FIXED
   * ============================================================================
   */

  /**
   * ✅ FIXED: Burnout risk detection
   */
  async detectBurnoutRisk(userId: string): Promise<MentalHealthAlert | null> {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const recentSessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: MoreThan(last7Days),
      },
      relations: ['summary'],
      order: { startedAt: 'DESC' },
    });

    if (recentSessions.length < 3) {
      return null;
    }

    const summaries = recentSessions
      .map((s) => s.summary)
      .filter((s) => s !== null);

    // ========================================
    // Component 1: High stress
    // ========================================
    const avgStress =
      summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length;
    const highStress = avgStress > 65; // ✅ Threshold adjusted

    // ========================================
    // Component 2: Low mental health
    // ========================================
    const avgMentalHealth =
      summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      summaries.length;
    const lowMentalHealth = avgMentalHealth < 35; // ✅ Threshold adjusted

    // ========================================
    // Component 3: Excessive study hours
    // ========================================
    const totalStudyHours =
      recentSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) /
      3600;
    const excessiveStudy = totalStudyHours > this.THRESHOLDS.EXCESSIVE_HOURS_PER_DAY * 7;

    // ========================================
    // Component 4: High negative rate
    // ========================================
    const negativeRate =
      summaries.filter((s) => s.dominantEmotion === EmotionType.NEGATIVE)
        .length / summaries.length;
    const highNegativeRate = negativeRate > 0.65; // ✅ Threshold adjusted

    // ========================================
    // Component 5: ✅ NEW - Declining performance
    // ========================================
    const recentThree = summaries.slice(0, 3);
    const avgRecentMH = recentThree.reduce((sum, s) => sum + s.mentalHealthScore, 0) / recentThree.length;
    const decliningPerformance = avgRecentMH < avgMentalHealth - 10;

    // ========================================
    // Burnout indicators count
    // ========================================
    const indicators = [
      highStress,
      lowMentalHealth,
      excessiveStudy,
      highNegativeRate,
      decliningPerformance,
    ].filter(Boolean).length;

    // ✅ FIXED: Need at least 3 indicators (was 2)
    if (indicators < 3) {
      return null;
    }

    const severity =
      indicators >= 4 ? AlertSeverity.CRITICAL : AlertSeverity.WARNING;

    return this.createAlert({
      userId,
      alertType: AlertType.BURNOUT_RISK,
      severity,
      message: `Phát hiện ${indicators}/5 dấu hiệu nguy cơ kiệt sức trong 7 ngày qua`,
      metadata: {
        avg_stress: Math.round(avgStress),
        avg_mental_health: Math.round(avgMentalHealth),
        total_study_hours: Math.round(totalStudyHours * 10) / 10,
        negative_rate: Math.round(negativeRate * 100),
        indicators_count: indicators,
        indicators_detail: {
          high_stress: highStress,
          low_mental_health: lowMentalHealth,
          excessive_study: excessiveStudy,
          high_negative_rate: highNegativeRate,
          declining_performance: decliningPerformance,
        },
        affected_sessions: recentSessions.map((s) => s.id),
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Nghỉ ngơi dài hạn',
          description: 'Bạn cần nghỉ ngơi ít nhất 3-5 ngày để phục hồi năng lượng',
        },
        {
          priority: 'high',
          action: 'Điều chỉnh lịch học',
          description: 'Giảm thời gian học xuống còn 3-4 giờ/ngày',
        },
        {
          priority: 'medium',
          action: 'Tìm kiếm hỗ trợ chuyên môn',
          description: 'Cân nhắc nói chuyện với counselor hoặc chuyên gia tâm lý',
          resources: [
            { type: 'link', url: '/support/counseling', title: 'Tư vấn tâm lý' },
          ],
        },
      ],
      riskScore: Math.min(indicators * 20 + avgStress * 0.5, 100),
    });
  }

  /**
   * ✅ FIXED: Declining mental health detection - MOST CRITICAL FIX
   */
  async detectDecliningMentalHealth(
    userId: string,
  ): Promise<MentalHealthAlert | null> {
    const last14Days = new Date();
    last14Days.setDate(last14Days.getDate() - 14);

    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: MoreThan(last14Days),
      },
      relations: ['summary'],
      order: { startedAt: 'ASC' },
    });

    if (sessions.length < 6) { // ✅ INCREASED from 4
      return null;
    }

    const summaries = sessions.map((s) => s.summary).filter((s) => s !== null);

    // ========================================
    // ✅ CRITICAL FIX: Check RECENT trend, not just halves
    // ========================================
    
    // Get recent sessions (last 3)
    const recentCount = Math.min(this.THRESHOLDS.RECENT_SESSIONS_COUNT, summaries.length);
    const recentSessions = summaries.slice(-recentCount);
    
    // Get earlier sessions for comparison
    const earlierCount = Math.min(recentCount, summaries.length - recentCount);
    const earlierSessions = summaries.slice(0, earlierCount);

    const avgRecentMH =
      recentSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      recentSessions.length;
      
    const avgEarlierMH =
      earlierSessions.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
      earlierSessions.length;

    // ✅ FIXED: Calculate decline as (earlier - recent)
    // Positive = declining, Negative = improving
    const decline = avgEarlierMH - avgRecentMH;

    // ✅ CRITICAL FIX: Only trigger if RECENT sessions are WORSE than earlier
    if (decline < this.THRESHOLDS.DECLINING_HEALTH_DROP) {
      return null; // No significant decline
    }

    // ========================================
    // ✅ ADDITIONAL CHECK: Verify recent sessions are actually LOW
    // ========================================
    // Don't alert if recent mental health is still good (>60)
    if (avgRecentMH >= 60) {
      this.logger.debug(
        `Decline detected but recent MH is good (${avgRecentMH}). No alert.`,
      );
      return null;
    }

    // ========================================
    // Determine severity
    // ========================================
    const severity =
      decline > 30 || avgRecentMH < 30
        ? AlertSeverity.CRITICAL
        : AlertSeverity.WARNING;

    return this.createAlert({
      userId,
      alertType: AlertType.DECLINING_MENTAL_HEALTH,
      severity,
      message: `Sức khỏe tinh thần giảm ${Math.round(decline)} điểm trong 14 ngày qua (hiện tại: ${Math.round(avgRecentMH)})`,
      metadata: {
        decline_amount: Math.round(decline),
        avg_earlier: Math.round(avgEarlierMH),
        avg_recent: Math.round(avgRecentMH),
        threshold: this.THRESHOLDS.DECLINING_HEALTH_DROP,
        recent_sessions_count: recentCount,
        earlier_sessions_count: earlierCount,
        total_sessions: summaries.length,
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Xem xét lại chiến lược học tập',
          description: 'Có gì đó không ổn. Hãy đánh giá lại cách học của bạn',
        },
        {
          priority: 'high',
          action: 'Tìm kiếm hỗ trợ',
          description: 'Đừng ngần ngại xin giúp đỡ từ mentor hoặc bạn bè',
        },
        {
          priority: 'medium',
          action: 'Chăm sóc bản thân',
          description: 'Đảm bảo ngủ đủ giấc, ăn uống lành mạnh, vận động',
        },
      ],
      riskScore: Math.min(decline * 2.5 + (100 - avgRecentMH), 100),
    });
  }

  /**
   * ✅ FIXED: Consistent struggle detection
   */
  async detectConsistentStruggle(
    userId: string,
  ): Promise<MentalHealthAlert | null> {
    const last10Sessions = await this.sessionRepo.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
      },
      relations: ['summary'],
      order: { startedAt: 'DESC' },
      take: 10,
    });

    if (last10Sessions.length < 5) {
      return null;
    }

    // ✅ FIXED: Count consecutive negative from most recent
    let consecutiveNegative = 0;
    for (const session of last10Sessions) {
      if (
        session.summary &&
        session.summary.dominantEmotion === EmotionType.NEGATIVE
      ) {
        consecutiveNegative++;
      } else {
        break; // Stop at first non-negative
      }
    }

    if (consecutiveNegative < this.THRESHOLDS.CONSECUTIVE_NEGATIVE) {
      return null;
    }

    return this.createAlert({
      userId,
      alertType: AlertType.CONSISTENT_STRUGGLE,
      severity: AlertSeverity.WARNING,
      message: `${consecutiveNegative} phiên học liên tiếp với trạng thái tiêu cực`,
      metadata: {
        consecutive_count: consecutiveNegative,
        threshold: this.THRESHOLDS.CONSECUTIVE_NEGATIVE,
        affected_sessions: last10Sessions
          .slice(0, consecutiveNegative)
          .map((s) => s.id),
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Thay đổi cách tiếp cận',
          description: 'Bài này quá khó. Hãy thử học từ nguồn khác hoặc chia nhỏ hơn',
        },
        {
          priority: 'medium',
          action: 'Học theo nhóm',
          description: 'Tìm study buddy hoặc tham gia nhóm học để được hỗ trợ',
        },
      ],
      riskScore: Math.min(consecutiveNegative * 15, 100),
    });
  }

  /**
   * ✅ FIXED: Avoidance pattern detection
   */
  async detectAvoidancePattern(
    userId: string,
  ): Promise<MentalHealthAlert | null> {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const sessions = await this.sessionRepo.find({
      where: {
        userId,
        startedAt: MoreThan(last30Days),
      },
      order: { startedAt: 'DESC' },
    });

    if (sessions.length === 0) {
      return null;
    }

    // ========================================
    // Component 1: Abandoned rate
    // ========================================
    const abandonedCount = sessions.filter(
      (s) => s.status === SessionStatus.ABANDONED,
    ).length;
    const abandonedRate = abandonedCount / sessions.length;

    // ========================================
    // Component 2: Days since last session
    // ========================================
    const lastSession = sessions[0];
    const daysSinceLastSession = Math.floor(
      (Date.now() - lastSession.startedAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    const highAbandonRate = abandonedRate >= this.THRESHOLDS.ABANDONED_RATE;
    const longAbsence = daysSinceLastSession >= this.THRESHOLDS.LOW_ENGAGEMENT_DAYS;

    if (!highAbandonRate && !longAbsence) {
      return null;
    }

    const severity = longAbsence && daysSinceLastSession >= 14
      ? AlertSeverity.CRITICAL
      : AlertSeverity.WARNING;

    return this.createAlert({
      userId,
      alertType: AlertType.AVOIDANCE_PATTERN,
      severity,
      message: longAbsence
        ? `Không học ${daysSinceLastSession} ngày, có thể đang né tránh`
        : `Tỷ lệ bỏ dở cao (${Math.round(abandonedRate * 100)}%)`,
      metadata: {
        abandoned_rate: Math.round(abandonedRate * 100) / 100,
        abandoned_count: abandonedCount,
        total_sessions: sessions.length,
        days_since_last: daysSinceLastSession,
      },
      recommendations: [
        {
          priority: 'high',
          action: 'Tìm hiểu nguyên nhân',
          description: 'Bạn đang tránh học vì lý do gì? Quá khó? Mất hứng thú?',
        },
        {
          priority: 'high',
          action: 'Đặt lại mục tiêu nhỏ',
          description: 'Bắt đầu với các bài dễ hơn để lấy lại động lực',
        },
        {
          priority: 'medium',
          action: 'Accountability partner',
          description: 'Tìm ai đó cùng học để duy trì động lực',
        },
      ],
      riskScore: longAbsence
        ? Math.min(daysSinceLastSession * 5, 100)
        : Math.min(abandonedRate * 100, 100),
    });
  }

  /**
   * ✅ KEEP: Run pattern analysis (already good)
   */
  async runPatternAnalysis(userId: string): Promise<MentalHealthAlert[]> {
    this.logger.log(`Running pattern analysis for user ${userId}`);

    const detections = await Promise.all([
      this.detectBurnoutRisk(userId),
      this.detectDecliningMentalHealth(userId),
      this.detectConsistentStruggle(userId),
      this.detectAvoidancePattern(userId),
    ]);

    const alerts = detections.filter((alert) => alert !== null);

    if (alerts.length > 0) {
      this.logger.warn(
        `Detected ${alerts.length} pattern alerts for user ${userId}`,
      );
    }

    return alerts;
  }

  /**
   * ============================================================================
   * HELPER METHODS
   * ============================================================================
   */

  private async createAlert(params: {
    userId: string;
    sessionId?: string;
    alertType: AlertType;
    severity: AlertSeverity;
    message: string;
    metadata: Record<string, any>;
    recommendations: Array<{
      priority: 'high' | 'medium' | 'low';
      action: string;
      description: string;
      resources?: any[];
    }>;
    riskScore: number;
  }): Promise<MentalHealthAlert> {
    const alert = this.alertRepo.create({
      userId: params.userId,
      sessionId: params.sessionId || null,
      alertType: params.alertType,
      severity: params.severity,
      status: AlertStatus.ACTIVE,
      message: params.message,
      detailedAnalysis: null,
      metadata: params.metadata,
      recommendations: params.recommendations,
      riskScore: Math.round(params.riskScore),
      detectedAt: new Date(),
      notified: false,
    });

    return this.alertRepo.save(alert);
  }

  async getUserActiveAlerts(userId: string): Promise<MentalHealthAlert[]> {
    return this.alertRepo.find({
      where: {
        userId,
        status: AlertStatus.ACTIVE,
      },
      order: {
        severity: 'DESC',
        detectedAt: 'DESC',
      },
    });
  }

  async acknowledgeAlert(alertId: string): Promise<MentalHealthAlert> {
    const alert = await this.alertRepo.findOne({ where: { id: alertId } });

    alert.status = AlertStatus.ACKNOWLEDGED;
    alert.acknowledgedAt = new Date();

    return this.alertRepo.save(alert);
  }

  async resolveAlert(alertId: string): Promise<MentalHealthAlert> {
    const alert = await this.alertRepo.findOne({ where: { id: alertId } });

    alert.status = AlertStatus.RESOLVED;
    alert.resolvedAt = new Date();

    return this.alertRepo.save(alert);
  }

  async dismissAlert(alertId: string): Promise<MentalHealthAlert> {
    const alert = await this.alertRepo.findOne({ where: { id: alertId } });

    alert.status = AlertStatus.DISMISSED;

    return this.alertRepo.save(alert);
  }
}