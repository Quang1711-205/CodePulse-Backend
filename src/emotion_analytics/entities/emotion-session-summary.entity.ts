import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { EmotionSession } from './emotion-session.entity';
import { EmotionType } from './emotion-snapshot.entity';

export enum AnalysisQuality {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
}

@Entity('emotion_session_summaries')
@Index(['dominantEmotion'])
@Index(['mentalHealthScore'])
@Index(['focusScore'])
@Index(['createdAt'])
export class EmotionSessionSummary {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', unsigned: true })
  id: string;

  @Column({
    name: 'session_id',
    type: 'varchar',
    length: 36,
    unique: true,
  })
  sessionId: string;

  @Column({
    name: 'dominant_emotion',
    type: 'enum',
    enum: EmotionType,
  })
  dominantEmotion: EmotionType;

  @Column({
    name: 'emotion_distribution',
    type: 'json',
    comment: '{"negative": 25.5, "neutral": 30.2, "positive": 44.3}',
  })
  emotionDistribution: {
    negative: number;
    neutral: number;
    positive: number;
  };

  @Column({
    name: 'mental_health_score',
    type: 'tinyint',
    unsigned: true,
    comment: '0-100, cao = tốt',
  })
  mentalHealthScore: number;

  @Column({
    name: 'focus_score',
    type: 'tinyint',
    unsigned: true,
    comment: '0-100, cao = tập trung',
  })
  focusScore: number;

  @Column({
    name: 'stress_score',
    type: 'tinyint',
    unsigned: true,
    comment: '0-100, cao = căng thẳng',
  })
  stressScore: number;

  @Column({
    name: 'flow_time_seconds',
    type: 'int',
    unsigned: true,
    comment: 'Thời gian trong trạng thái flow (positive + high confidence)',
  })
  flowTimeSeconds: number;

  @Column({
    name: 'positive_time_seconds',
    type: 'int',
    unsigned: true,
  })
  positiveTimeSeconds: number;

  @Column({
    name: 'neutral_time_seconds',
    type: 'int',
    unsigned: true,
  })
  neutralTimeSeconds: number;

  @Column({
    name: 'negative_time_seconds',
    type: 'int',
    unsigned: true,
  })
  negativeTimeSeconds: number;

  @Column({
    name: 'avg_confidence',
    type: 'decimal',
    precision: 5,
    scale: 4,
  })
  avgConfidence: number;

  @Column({
    name: 'avg_stability',
    type: 'decimal',
    precision: 5,
    scale: 4,
  })
  avgStability: number;

  @Column({
    name: 'reliability_rate',
    type: 'decimal',
    precision: 5,
    scale: 4,
    comment: 'Tỷ lệ snapshot reliable',
  })
  reliabilityRate: number;

  @Column({
    name: 'emotion_changes',
    type: 'int',
    unsigned: true,
    comment: 'Số lần đổi cảm xúc',
  })
  emotionChanges: number;

  @Column({
    name: 'emotional_volatility',
    type: 'decimal',
    precision: 5,
    scale: 4,
    comment: '0-1, cao = dao động nhiều',
  })
  emotionalVolatility: number;

  @Column({
    name: 'peak_moments',
    type: 'json',
    nullable: true,
    comment: 'Top 3-5 thời điểm tích cực nhất',
  })
  peakMoments: Array<{
    timestamp: number;
    emotion: string;
    confidence: number;
    elapsedSeconds: number;
  }> | null;

  @Column({
    name: 'struggle_moments',
    type: 'json',
    nullable: true,
    comment: 'Top 3-5 thời điểm khó khăn nhất',
  })
  struggleMoments: Array<{
    timestamp: number;
    emotion: string;
    confidence: number;
    elapsedSeconds: number;
  }> | null;

  @Column({
    type: 'json',
    nullable: true,
    comment: 'Gợi ý cải thiện dựa trên pattern',
  })
  suggestions: string[] | null;

  @Column({
    name: 'total_snapshots',
    type: 'int',
    unsigned: true,
  })
  totalSnapshots: number;

  @Column({
    name: 'analysis_quality',
    type: 'enum',
    enum: AnalysisQuality,
  })
  analysisQuality: AnalysisQuality;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToOne(() => EmotionSession, (session) => session.summary, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'session_id' })
  session: EmotionSession;
}
