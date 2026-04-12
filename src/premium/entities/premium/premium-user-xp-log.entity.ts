import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `user_xp_log` in learn_code_premium
 *
 * Log mỗi lần user nhận XP từ bất kỳ nguồn nào.
 * Không bao giờ xóa dòng — chỉ thêm mới.
 */
@Entity('user_xp_log')
@Index('idx_user_date', ['user_id', 'earned_at'])
export class PremiumUserXpLog {
  @PrimaryGeneratedColumn()
  xp_id: number;

  /** FK → learn_code.users.user_id */
  @Column()
  user_id: number;

  @Column()
  xp_amount: number;

  @Column({
    type: 'enum',
    enum: ['lesson', 'exercise', 'assessment', 'streak_bonus', 'challenge', 'daily_goal'],
  })
  source: 'lesson' | 'exercise' | 'assessment' | 'streak_bonus' | 'challenge' | 'daily_goal';

  /**
   * lesson_id / submission_id / result_id tuỳ source
   */
  @Column({ type: 'int', nullable: true })
  ref_id: number | null;

  @CreateDateColumn()
  earned_at: Date;
}