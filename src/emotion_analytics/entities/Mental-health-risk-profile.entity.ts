import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export const decimalTransformer = {
  to: (value?: number) => value,
  from: (value?: string | null) => (value === null ? null : Number(value)),
};


export enum RiskLevel {
  LOW = 'low',
  MODERATE = 'moderate',
  HIGH = 'high',
  SEVERE = 'severe',
}

@Entity('mental_health_risk_profiles')
@Index(['userId'], { unique: true })
export class MentalHealthRiskProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36, unique: true })
  userId: string;

  @Column({
    name: 'overall_risk_level',
    type: 'enum',
    enum: RiskLevel,
    default: RiskLevel.LOW,
  })
  overallRiskLevel: RiskLevel;

  @Column({
    name: 'risk_score',
    type: 'decimal',
    precision: 5,
    scale: 2,
    comment: '0-100, composite risk score',
    transformer: decimalTransformer,
  })
  riskScore: number;

  // Component scores
  @Column({
    name: 'stress_risk',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  stressRisk: number;

  @Column({
    name: 'burnout_risk',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  burnoutRisk: number;

  @Column({
    name: 'engagement_risk',
    type: 'decimal',
    precision: 5,
    scale: 2,
    comment: 'Risk from low engagement',
    transformer: decimalTransformer,
  })
  engagementRisk: number;

  @Column({
    name: 'stability_risk',
    type: 'decimal',
    precision: 5,
    scale: 2,
    comment: 'Risk from emotional instability',
    transformer: decimalTransformer,
  })
  stabilityRisk: number;

  // Trend indicators
  @Column({
    name: 'mental_health_trend_7d',
    type: 'decimal',
    precision: 5,
    scale: 2,
    comment: 'Change in mental health score over 7 days',
    transformer: decimalTransformer,
  })
  mentalHealthTrend7d: number;

  @Column({
    name: 'mental_health_trend_30d',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  mentalHealthTrend30d: number;

  @Column({
    name: 'focus_trend_7d',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  focusTrend7d: number;

  @Column({
    name: 'stress_trend_7d',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  stressTrend7d: number;

  // Activity metrics
  @Column({
    name: 'sessions_last_7d',
    type: 'int',
    unsigned: true,
  })
  sessionsLast7d: number;

  @Column({
    name: 'sessions_last_30d',
    type: 'int',
    unsigned: true,
  })
  sessionsLast30d: number;

  @Column({
    name: 'avg_session_duration_minutes',
    type: 'decimal',
    precision: 6,
    scale: 2,
    transformer: decimalTransformer,
  })
  avgSessionDurationMinutes: number;

  @Column({
    name: 'abandoned_sessions_rate',
    type: 'decimal',
    precision: 5,
    scale: 4,
    comment: 'Tỷ lệ bỏ dở',
    transformer: decimalTransformer,
  })
  abandonedSessionsRate: number;

  // Pattern flags
  @Column({
    name: 'has_consistent_struggle',
    type: 'boolean',
    default: false,
  })
  hasConsistentStruggle: boolean;

  @Column({
    name: 'has_declining_pattern',
    type: 'boolean',
    default: false,
  })
  hasDecliningPattern: boolean;

  @Column({
    name: 'has_irregular_schedule',
    type: 'boolean',
    default: false,
  })
  hasIrregularSchedule: boolean;

  @Column({
    name: 'has_excessive_study',
    type: 'boolean',
    default: false,
  })
  hasExcessiveStudy: boolean;

  @Column({
    name: 'days_since_last_positive_session',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  daysSinceLastPositiveSession: number | null;

  @Column({
    name: 'consecutive_negative_sessions',
    type: 'int',
    unsigned: true,
    default: 0,
  })
  consecutiveNegativeSessions: number;

  // Alert history summary
  @Column({
    name: 'total_critical_alerts',
    type: 'int',
    unsigned: true,
    default: 0,
  })
  totalCriticalAlerts: number;

  @Column({
    name: 'unresolved_alerts_count',
    type: 'int',
    unsigned: true,
    default: 0,
  })
  unresolvedAlertsCount: number;

  @Column({
    name: 'last_alert_at',
    type: 'timestamp',
    nullable: true,
  })
  lastAlertAt: Date | null;

  // Recommendations
  @Column({
    name: 'active_recommendations',
    type: 'json',
    nullable: true,
    comment: 'Current active recommendations',
  })
  activeRecommendations: string[] | null;

  @Column({
    name: 'intervention_needed',
    type: 'boolean',
    default: false,
    comment: 'Cần can thiệp khẩn cấp',
  })
  interventionNeeded: boolean;

  @Column({
    name: 'last_calculated_at',
    type: 'timestamp',
  })
  lastCalculatedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}