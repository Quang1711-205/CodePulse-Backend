// src/entities/submission-test-results.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { ExerciseSubmission } from './exercise-submissions.entity';
import { TestCase } from './test-case.entity';

@Entity('submission_test_results')
@Index(['submission'])
export class SubmissionTestResult {
  @PrimaryGeneratedColumn()
  result_id: number;

  @Column({ type: 'int' })
  submission_id: number;

  @Column({ type: 'int' })
  test_case_id: number;

  @Column({ type: 'enum', enum: ['passed', 'failed', 'error', 'timeout'] })
  status: 'passed' | 'failed' | 'error' | 'timeout';

  @Column({ type: 'text', nullable: true })
  actual_output: string;

  @Column({ type: 'int', nullable: true })
  execution_time_ms: number;

  @Column({ type: 'text', nullable: true })
  error_message: string;

  // Relations
  @ManyToOne(() => ExerciseSubmission, submission => submission.test_results, { onDelete: 'CASCADE' })
  submission: ExerciseSubmission;

  @ManyToOne(() => TestCase, test_case => test_case.submission_results, { onDelete: 'CASCADE' })
  test_case: TestCase;
}