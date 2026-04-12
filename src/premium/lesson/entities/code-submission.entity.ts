import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('code_submissions')
export class CodeSubmission {
  @PrimaryGeneratedColumn()
  submission_id: number;
 
  @Column() user_id: number;
  @Column() exercise_id: number;
  @Column({ type: 'longtext' }) submitted_code: string;
  @Column({ default: 'java' }) language: string;
  @Column({ type: 'enum', enum: ['run','submit'], default: 'submit' }) submission_type: string;
  @Column({ type: 'enum', enum: ['pending','accepted','wrong_answer','time_limit','runtime_error','compile_error','memory_exceeded'] }) status: string;
  @Column({ default: 0 }) score: number;
  @Column({ nullable: true }) execution_time_ms: number;
  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true }) memory_used_mb: number;
  @Column({ default: 0 }) test_cases_passed: number;
  @Column({ default: 0 }) total_test_cases: number;
  @Column({ type: 'json', nullable: true }) test_results: any;
  @Column({ type: 'text', nullable: true }) ai_feedback: string;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) submitted_at: Date;
}