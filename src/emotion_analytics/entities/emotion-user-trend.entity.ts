import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum PeriodType {
  WEEK = 'week',
  MONTH = 'month',
}

export enum TrendDirection {
  IMPROVING = 'improving',
  STABLE = 'stable',
  DECLINING = 'declining',
}

@Entity('emotion_user_trends')
@Index(['userId', 'periodType', 'periodStart'], { unique: true })
@Index(['periodStart'])
export class EmotionUserTrend {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', unsigned: true })
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  @Column({
    name: 'period_type',
    type: 'enum',
    enum: PeriodType,
  })
  periodType: PeriodType;

  @Column({ name: 'period_start', type: 'date' })
  periodStart: Date;

  @Column({ name: 'period_end', type: 'date' })
  periodEnd: Date;

  @Column({
    name: 'total_sessions',
    type: 'int',
    unsigned: true,
  })
  totalSessions: number;

  @Column({
    name: 'total_duration_minutes',
    type: 'int',
    unsigned: true,
  })
  totalDurationMinutes: number;

  @Column({
    name: 'avg_mental_health',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  avgMentalHealth: number;

  @Column({
    name: 'avg_focus',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  avgFocus: number;

  @Column({
    name: 'avg_stress',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  avgStress: number;

  @Column({
    name: 'overall_emotion_distribution',
    type: 'json',
  })
  overallEmotionDistribution: {
    negative: number;
    neutral: number;
    positive: number;
  };

  @Column({
    name: 'best_session_id',
    type: 'varchar',
    length: 36,
    nullable: true,
  })
  bestSessionId: string | null;

  @Column({
    name: 'worst_session_id',
    type: 'varchar',
    length: 36,
    nullable: true,
  })
  worstSessionId: string | null;

  @Column({
    name: 'mental_health_trend',
    type: 'enum',
    enum: TrendDirection,
    nullable: true,
  })
  mentalHealthTrend: TrendDirection | null;

  @Column({
    name: 'focus_trend',
    type: 'enum',
    enum: TrendDirection,
    nullable: true,
  })
  focusTrend: TrendDirection | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}