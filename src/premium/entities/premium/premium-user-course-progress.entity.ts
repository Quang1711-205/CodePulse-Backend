import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_course_progress` in learn_code_premium
 *
 * Tiến độ tổng quan của user trong 1 khóa học.
 * 1 row duy nhất per (user_id, course_id).
 */
@Entity('user_course_progress')
@Index('uq_user_course', ['user_id', 'course_id'], { unique: true })
@Index('idx_last_accessed', ['user_id', 'last_accessed'])
export class PremiumUserCourseProgress {
  @PrimaryGeneratedColumn()
  progress_id: number;

  /** FK → learn_code.users.user_id */
  @Column()
  user_id: number;

  @Column()
  course_id: number;

  /** % hoàn thành khoá học (0.00 – 100.00) */
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  completion_pct: number;

  /** Tổng XP tích lũy từ khoá học này */
  @Column({ default: 0 })
  total_xp_earned: number;

  @Column({ default: 0 })
  lessons_completed: number;

  @Column({ default: 0 })
  exercises_completed: number;

  /** Tổng số phút đã học */
  @Column({ default: 0 })
  total_time_minutes: number;

  /** ID chương đang học */
  @Column({ type: 'int', nullable: true })
  current_section_id: number | null;

  /** ID bài đang học */
  @Column({ type: 'int', nullable: true })
  current_lesson_id: number | null;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date | null;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_completed: number;

  @CreateDateColumn()
  started_at: Date;

  @UpdateDateColumn()
  last_accessed: Date;
}