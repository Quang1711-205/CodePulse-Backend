import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { EmotionSession } from './emotion-session.entity';

export enum AlertSeverity {
  INFO = 'info',           // Thông tin - không đáng lo
  WARNING = 'warning',     // Cảnh báo - cần chú ý
  CRITICAL = 'critical',   // Nghiêm trọng - cần hành động ngay
  EMERGENCY = 'emergency', // Khẩn cấp - nguy hiểm cao
}

export enum AlertType {
  // Real-time alerts (trong session)
  STRESS_SPIKE = 'stress_spike',                    // Đột ngột tăng stress
  PROLONGED_NEGATIVE = 'prolonged_negative',        // Tiêu cực kéo dài
  LOW_FOCUS = 'low_focus',                          // Mất tập trung
  EMOTIONAL_INSTABILITY = 'emotional_instability',  // Cảm xúc không ổn định
  
  // Pattern alerts (qua nhiều sessions)
  BURNOUT_RISK = 'burnout_risk',                    // Nguy cơ kiệt sức
  DECLINING_MENTAL_HEALTH = 'declining_mental_health', // Sức khỏe giảm sút
  CONSISTENT_STRUGGLE = 'consistent_struggle',       // Gặp khó khăn liên tục
  AVOIDANCE_PATTERN = 'avoidance_pattern',          // Né tránh học tập
  
  // Behavioral alerts
  IRREGULAR_SCHEDULE = 'irregular_schedule',         // Lịch học không đều
  EXCESSIVE_STUDY = 'excessive_study',               // Học quá nhiều
  LOW_ENGAGEMENT = 'low_engagement',                 // Ít tương tác
}

export enum AlertStatus {
  ACTIVE = 'active',       // Đang cảnh báo
  ACKNOWLEDGED = 'acknowledged', // Đã xác nhận
  RESOLVED = 'resolved',   // Đã giải quyết
  DISMISSED = 'dismissed', // Đã bỏ qua
}

@Entity('mentals_healths_alerts')
@Index(['userId', 'createdAt'])
@Index(['severity', 'status'])
@Index(['alertType', 'status'])
export class MentalHealthAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  @Index()
  userId: string;

  @Column({
    name: 'session_id',
    type: 'varchar',
    length: 36,
    nullable: true,
    comment: 'NULL nếu là alert từ pattern analysis',
  })
  sessionId: string | null;

  @Column({
    name: 'alert_type',
    type: 'enum',
    enum: AlertType,
  })
  alertType: AlertType;

  @Column({
    type: 'enum',
    enum: AlertSeverity,
  })
  severity: AlertSeverity;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    default: AlertStatus.ACTIVE,
  })
  status: AlertStatus;

  @Column({
    type: 'varchar',
    length: 500,
    comment: 'Mô tả ngắn gọn về cảnh báo',
  })
  message: string;

  @Column({
    name: 'detailed_analysis',
    type: 'text',
    nullable: true,
    comment: 'Phân tích chi tiết',
  })
  detailedAnalysis: string | null;

  @Column({
    type: 'json',
    comment: 'Dữ liệu hỗ trợ (metrics, thresholds, etc)',
  })
  metadata: {
    trigger_value?: number;
    threshold?: number;
    duration?: number;
    affected_sessions?: string[];
    related_metrics?: Record<string, number>;
    [key: string]: any;
  };

  @Column({
    type: 'json',
    comment: 'Danh sách khuyến nghị hành động',
  })
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low';
    action: string;
    description: string;
    resources?: string[]; // Links to help resources
  }>;

  @Column({
    name: 'risk_score',
    type: 'tinyint',
    unsigned: true,
    comment: '0-100, higher = more risk',
  })
  riskScore: number;

  @Column({
    name: 'detected_at',
    type: 'timestamp',
    comment: 'Thời điểm phát hiện',
  })
  detectedAt: Date;

  @Column({
    name: 'acknowledged_at',
    type: 'timestamp',
    nullable: true,
  })
  acknowledgedAt: Date | null;

  @Column({
    name: 'resolved_at',
    type: 'timestamp',
    nullable: true,
  })
  resolvedAt: Date | null;

  @Column({
    name: 'notified',
    type: 'boolean',
    default: false,
    comment: 'Đã gửi thông báo cho user chưa',
  })
  notified: boolean;

  @Column({
    name: 'notification_channels',
    type: 'simple-array',
    nullable: true,
    comment: 'email,push,sms',
  })
  notificationChannels: string[] | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => EmotionSession, { nullable: true })
  @JoinColumn({ name: 'session_id' })
  session: EmotionSession | null;
}