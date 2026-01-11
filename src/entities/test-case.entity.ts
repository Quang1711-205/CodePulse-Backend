// src/entities/test-cases.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { Exercise } from './exercise.entity';
import { SubmissionTestResult } from './submission-test-results.entity';
import { OneToMany } from 'typeorm';
import { CreateDateColumn } from 'typeorm';

@Entity('test_cases')
@Index(['exercise'])
export class TestCase {
  @PrimaryGeneratedColumn()
  test_case_id: number;

  @Column({ type: 'int' })
  exercise_id: number;

  @Column({ type: 'text' })
  input_data: string;

  @Column({ type: 'text' })
  expected_output: string;

  @Column({ type: 'boolean', default: false })
  is_sample: boolean;

  @Column({ type: 'boolean', default: false })
  is_hidden: boolean;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'int', default: 1 })
  points: number;

  @Column({ type: 'int', default: 1000 })
  time_limit_ms: number;

  @Column({ type: 'int', default: 128 })
  memory_limit_mb: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Exercise, exercise => exercise.test_cases, { onDelete: 'CASCADE' })
  exercise: Exercise;

  @OneToMany(() => SubmissionTestResult, result => result.test_case)
  submission_results: SubmissionTestResult[];
}