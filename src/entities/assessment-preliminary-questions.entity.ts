// src/entities/assessment-preliminary-questions.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { AssessmentAttempt } from './assessment-attempts.entity';

@Entity('assessment_preliminary_questions')
@Index(['attempt'])
export class AssessmentPreliminaryQuestion {
  @PrimaryGeneratedColumn()
  prelim_question_id: number;

  @Column({ type: 'int' })
  attempt_id: number;

  @Column({ type: 'int' })
  question_number: number;

  @Column({ type: 'text' })
  question_text: string;

  @Column({ type: 'text' })
  option_a: string;

  @Column({ type: 'text' })
  option_b: string;

  @Column({ type: 'text' })
  option_c: string;

  @Column({ type: 'text' })
  option_d: string;

  @Column({ type: 'enum', enum: ['A', 'B', 'C', 'D'] })
  correct_answer: 'A' | 'B' | 'C' | 'D';

  @Column({ type: 'enum', enum: ['A', 'B', 'C', 'D'], nullable: true })
  user_answer: 'A' | 'B' | 'C' | 'D';

  @Column({ type: 'boolean', default: false })
  is_correct: boolean;

  @Column({ type: 'int', default: 1 })
  points: number;

  // Relations
  @ManyToOne(() => AssessmentAttempt, attempt => attempt.preliminary_questions, { onDelete: 'CASCADE' })
  attempt: AssessmentAttempt;
}