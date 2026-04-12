import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_streaks` in learn_code_premium
 * 1 row duy nhất per user_id.
 */
@Entity('user_streaks')
@Index('uq_user_id', ['user_id'], { unique: true })
export class PremiumUserStreak {
  @PrimaryGeneratedColumn()
  streak_id: number;

  @Column({ unique: true })
  user_id: number;

  @Column({ default: 0 })
  current_streak: number;

  @Column({ default: 0 })
  longest_streak: number;

  @Column({ type: 'date', nullable: true })
  last_activity_date: string | null;

  /** Số lần dùng streak freeze còn lại */
  @Column({ type: 'tinyint', default: 0 })
  streak_freeze_count: number;

  @UpdateDateColumn()
  updated_at: Date;
}