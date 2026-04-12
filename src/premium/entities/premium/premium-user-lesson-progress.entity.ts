import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_lesson_progress` in learn_code_premium
 * Tiến độ theo bài học (1 row per user_id + lesson_id).
 */
@Entity('user_lesson_progress')
@Index('uq_user_lesson', ['user_id', 'lesson_id'], { unique: true })
export class PremiumUserLessonProgress {
  @PrimaryGeneratedColumn()
  lp_id: number;

  @Column()
  user_id: number;

  @Column()
  lesson_id: number;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  theory_viewed: number;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  quiz_completed: number;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_completed: number;

  @Column({ default: 0 })
  time_spent_min: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date | null;

  @UpdateDateColumn()
  last_accessed: Date;
}