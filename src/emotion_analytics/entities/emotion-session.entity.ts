import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { EmotionSnapshot } from './emotion-snapshot.entity';
import { EmotionSessionSummary } from './emotion-session-summary.entity';

export enum SessionStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned',
  ERROR = 'error',
}

@Entity('emotion_sessions')
@Index(['userId', 'exerciseId'])
@Index(['userId', 'startedAt'])
@Index(['status', 'startedAt'])
export class EmotionSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  @Index()
  userId: string;

  @Column({ name: 'exercise_id', type: 'varchar', length: 36 })
  exerciseId: string;

  @Column({
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.ACTIVE,
  })
  status: SessionStatus;

  @Column({ name: 'started_at', type: 'timestamp' })
  startedAt: Date;

  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  @Index()
  endedAt: Date | null;

  @Column({
    name: 'duration_seconds',
    type: 'int',
    unsigned: true,
    nullable: true,
    comment: 'Thời gian làm bài thực tế',
  })
  durationSeconds: number | null;

  @Column({
    name: 'device_type',
    type: 'varchar',
    length: 50,
    nullable: true,
    comment: 'desktop/mobile/tablet',
  })
  deviceType: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  browser: string | null;

  @Column({
    name: 'total_snapshots',
    type: 'int',
    unsigned: true,
    default: 0,
  })
  totalSnapshots: number;

  @Column({
    name: 'last_snapshot_at',
    type: 'timestamp',
    nullable: true,
  })
  lastSnapshotAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => EmotionSnapshot, (snapshot) => snapshot.session)
  snapshots: EmotionSnapshot[];

  @OneToOne(() => EmotionSessionSummary, (summary) => summary.session)
  summary: EmotionSessionSummary;
}