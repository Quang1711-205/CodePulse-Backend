// src/entities/assessment-advanced-exercises.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { AssessmentAttempt } from './assessment-attempts.entity';

@Entity('assessment_advanced_exercises')
@Index(['attempt'])
export class AssessmentAdvancedExercise {
  @PrimaryGeneratedColumn()
  adv_exercise_id: number;

  @Column({ type: 'int' })
  attempt_id: number;

  @Column({ type: 'int' })
  exercise_number: number;

  @Column({ length: 200 })
  problem_title: string;

  @Column({ type: 'text' })
  problem_description: string;

  @Column({ type: 'text', nullable: true })
  input_format: string;

  @Column({ type: 'text', nullable: true })
  output_format: string;

  @Column({ type: 'text', nullable: true })
  sample_input: string;

  @Column({ type: 'text', nullable: true })
  sample_output: string;

  @Column({ type: 'text', nullable: true })
  user_submitted_code: string;

  @Column({ type: 'text', nullable: true })
  ai_evaluation: string;

  @Column({ type: 'int', default: 0 })
  points_earned: number;

  @Column({ type: 'int', default: 20 })
  max_points: number;

  // Relations
  @ManyToOne(() => AssessmentAttempt, attempt => attempt.advanced_exercises, { onDelete: 'CASCADE' })
  attempt: AssessmentAttempt;
}