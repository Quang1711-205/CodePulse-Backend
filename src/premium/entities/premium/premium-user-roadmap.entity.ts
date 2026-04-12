import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_roadmap` in learn_code_premium
 *
 * Lộ trình cá nhân hóa — cập nhật liên tục theo Level 1+2+3.
 * 1 row per (user_id, section_id).
 */
@Entity('user_roadmap')
@Index('uq_user_section', ['user_id', 'section_id'], { unique: true })
@Index('idx_user_course', ['user_id', 'course_id'])
@Index('idx_status', ['user_id', 'current_status'])
@Index('idx_mastery', ['user_id', 'mastery_score'])
export class PremiumUserRoadmap {
  @PrimaryGeneratedColumn()
  roadmap_id: number;

  @Column()
  user_id: number;

  @Column()
  course_id: number;

  @Column()
  section_id: number;

  /** Trạng thái ban đầu từ quiz onboarding */
  @Column({
    type: 'enum',
    enum: ['focus', 'normal', 'skip'],
    default: 'normal',
  })
  initial_status: 'focus' | 'normal' | 'skip';

  /** Trạng thái hiện tại — cập nhật liên tục */
  @Column({
    type: 'enum',
    enum: ['focus', 'normal', 'skip', 'weak', 'needs_review', 'strong'],
    default: 'normal',
  })
  current_status: 'focus' | 'normal' | 'skip' | 'weak' | 'needs_review' | 'strong';

  @Column({ type: 'smallint', default: 0 })
  priority_order: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  estimated_hours: number | null;

  /** 0-100: độ thành thạo hiện tại */
  @Column({ type: 'tinyint', nullable: true })
  mastery_score: number | null;

  /** Điểm bài test gần nhất */
  @Column({ type: 'tinyint', nullable: true })
  last_score: number | null;

  /** Số lần test section này */
  @Column({ type: 'smallint', default: 0 })
  attempt_count: number;

  /**
   * JSON: [{date, score, total, source: 'assessment'|'quiz'|'challenge'}]
   */
  @Column({ type: 'json', nullable: true })
  score_history: object | null;

  @Column({
    type: 'enum',
    enum: ['quiz_onboarding', 'assessment', 'weekly_challenge', 'manual', 'ai_suggest'],
    nullable: true,
    default: 'quiz_onboarding',
  })
  last_updated_reason:
    | 'quiz_onboarding'
    | 'assessment'
    | 'weekly_challenge'
    | 'manual'
    | 'ai_suggest'
    | null;

  /** 1 = user tự lock, không cho hệ thống tự cập nhật */
  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_locked: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}