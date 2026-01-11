// src/entities/exercise-submissions.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { SubmissionTestResult } from './submission-test-results.entity';
import { JoinColumn } from 'typeorm';

@Entity('exercise_submissions')
@Index(['user', 'exercise', 'submitted_at'])
@Index(['exercise'])
export class ExerciseSubmission {
  @PrimaryGeneratedColumn()
  submission_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  exercise_id: number;

  @Column({ type: 'text' })
  submitted_code: string;

  @Column({ length: 20, default: 'java' })
  language: string;

  @Column({ type: 'enum', enum: ['pending', 'accepted', 'wrong_answer', 'time_limit', 'runtime_error', 'compile_error'] })
  status: 'pending' | 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error';

  @Column({ type: 'int', default: 0 })
  score: number;

  @Column({ length: 5, nullable: true })
  performance_grade: string;

  @Column({ type: 'int', nullable: true })
  execution_time_ms: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  memory_used_mb: number;

  @Column({ type: 'int', default: 0 })
  test_cases_passed: number;

  @Column({ type: 'int', default: 0 })
  total_test_cases: number;

  @Column({ type: 'text', nullable: true })
  ai_feedback: string;

  @CreateDateColumn()
  submitted_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.exercise_submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  @OneToMany(() => SubmissionTestResult, result => result.submission)
  test_results: SubmissionTestResult[];
}