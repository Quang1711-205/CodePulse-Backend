import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_section_progress` in learn_code_premium
 * Tiến độ theo chương (1 row per user_id + section_id).
 */
@Entity('user_section_progress')
@Index('uq_user_section', ['user_id', 'section_id'], { unique: true })
export class PremiumUserSectionProgress {
  @PrimaryGeneratedColumn()
  sp_id: number;

  @Column()
  user_id: number;

  @Column()
  section_id: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  completion_pct: number;

  @Column({ default: 0 })
  exercises_done: number;

  @Column({ default: 0 })
  total_exercises: number;

  /** Điểm tốt nhất (0-100) */
  @Column({ type: 'tinyint', nullable: true })
  best_score: number | null;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_completed: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date | null;

  @UpdateDateColumn()
  last_accessed: Date;
}