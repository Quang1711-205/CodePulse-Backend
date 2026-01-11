import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { EmotionSession } from './emotion-session.entity';

export enum EmotionType {
  NEGATIVE = 'negative',
  NEUTRAL = 'neutral',
  POSITIVE = 'positive',
}

export enum EmotionStrength {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

@Entity('emotion_snapshots')
@Index(['sessionId', 'timestamp'])
@Index(['sessionId', 'elapsedSeconds'])
@Index(['emotion'])
@Index(['isReliable', 'confidence'])
export class EmotionSnapshot {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', unsigned: true })
  id: string;

  @Column({ name: 'session_id', type: 'varchar', length: 36 })
  sessionId: string;

  @Column({
    type: 'enum',
    enum: EmotionType,
  })
  emotion: EmotionType;

  @Column({
    name: 'emotion_vi',
    type: 'varchar',
    length: 20,
    comment: 'Tiêu cực/Bình thường/Tích cực',
  })
  emotionVi: string;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 4,
    comment: '0.0000 - 1.0000',
  })
  confidence: number;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 4,
    comment: '0.0000 - 1.0000',
  })
  stability: number;

  @Column({
    type: 'enum',
    enum: EmotionStrength,
  })
  strength: EmotionStrength;

  @Column({ name: 'is_reliable', type: 'boolean', default: false })
  isReliable: boolean;

  @Column({
    type: 'json',
    comment: '{"negative": 0.2, "neutral": 0.3, "positive": 0.5}',
  })
  probabilities: {
    negative: number;
    neutral: number;
    positive: number;
  };

  @Column({
    type: 'timestamp',
    precision: 3,
    comment: 'Thời điểm snapshot (ms precision)',
  })
  timestamp: Date;

  @Column({
    name: 'elapsed_seconds',
    type: 'decimal',
    precision: 10,
    scale: 3,
    comment: 'Giây kể từ khi bắt đầu session',
  })
  elapsedSeconds: number;

  @Column({
    name: 'buffer_size',
    type: 'smallint',
    unsigned: true,
    nullable: true,
    comment: 'Số keystroke trong buffer',
  })
  bufferSize: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => EmotionSession, (session) => session.snapshots, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'session_id' })
  session: EmotionSession;
}