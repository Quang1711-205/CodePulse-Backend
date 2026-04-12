import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PremiumExercise } from './premium-exercise.entity';

/**
 * Maps to `code_submissions` in learn_code_premium
 *
 * Lưu tất cả lần nộp bài: cả run thử (submission_type='run')
 * và submit chính thức (submission_type='submit').
 */
@Entity('code_submissions')
export class PremiumCodeSubmission {
  @PrimaryGeneratedColumn()
  submission_id: number;

  /** FK → learn_code.users.user_id (cross-DB, không có FK constraint) */
  @Column()
  user_id: number;

  @Column()
  exercise_id: number;

  @Column({ type: 'longtext' })
  submitted_code: string;

  @Column({ length: 20, default: 'java' })
  language: string;

  /**
   * run   = chạy thử, không tính điểm chính thức
   * submit = nộp chính thức
   */
  @Column({
    type: 'enum',
    enum: ['run', 'submit'],
    default: 'submit',
  })
  submission_type: 'run' | 'submit';

  @Column({
    type: 'enum',
    enum: [
      'pending',
      'accepted',
      'wrong_answer',
      'time_limit',
      'runtime_error',
      'compile_error',
      'memory_exceeded',
    ],
  })
  status: string;

  @Column({ default: 0 })
  score: number;

  @Column({ type: 'int', nullable: true })
  execution_time_ms: number | null;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  memory_used_mb: number | null;

  @Column({ default: 0 })
  test_cases_passed: number;

  @Column({ default: 0 })
  total_test_cases: number;

  /**
   * JSON: [{test_case_id, passed, actual_output, expected_output, time_ms}]
   */
  @Column({ type: 'json', nullable: true })
  test_results: object | null;

  /** Feedback AI khi AC — lưu dạng JSON string từ Gemini */
  @Column({ type: 'text', nullable: true })
  ai_feedback: string | null;

  @CreateDateColumn()
  submitted_at: Date;

  @ManyToOne(() => PremiumExercise, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: PremiumExercise;
}