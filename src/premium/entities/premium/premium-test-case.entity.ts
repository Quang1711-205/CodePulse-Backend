import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PremiumExercise } from './premium-exercise.entity';

/**
 * Maps to `test_cases` in learn_code_premium
 *
 * Lưu ý schema dùng tên cột `input` (không phải input_data).
 * Express Judge (/api/submit) đọc đúng cột này.
 */
@Entity('test_cases')
export class PremiumTestCase {
  @PrimaryGeneratedColumn()
  test_case_id: number;

  @Column()
  exercise_id: number;

  /** Stdin truyền vào khi chạy */
  @Column({ name: 'input', type: 'text' })
  input: string;

  @Column({ type: 'text' })
  expected_output: string;

  /** 1 = hiển thị cho user, 0 = ẩn */
  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_sample: number;

  /** 1 = chỉ chạy khi submit */
  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_hidden: number;

  /** Trọng số điểm của test case này */
  @Column({ default: 1 })
  score_weight: number;

  @Column({ default: 0 })
  display_order: number;

  @ManyToOne(() => PremiumExercise, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: PremiumExercise;
}