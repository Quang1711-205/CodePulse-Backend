// src/entities/assessment-attempts.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { ComprehensiveAssessment } from './comprehensive-assessments.entity';
import { AssessmentPreliminaryQuestion } from './assessment-preliminary-questions.entity';
import { AssessmentAdvancedExercise } from './assessment-advanced-exercises.entity';
import { User } from './user.entity';

@Entity('assessment_attempts')
@Index(['user', 'assessment', 'submitted_at'])
export class AssessmentAttempt {
  @PrimaryGeneratedColumn()
  attempt_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  assessment_id: number;

  @Column({ type: 'enum', enum: ['preliminary', 'advanced'] })
  assessment_type: 'preliminary' | 'advanced';

  @Column({ type: 'json', nullable: true })
  ai_generated_questions: any;

  @Column({ type: 'json', nullable: true })
  user_answers: any;

  @Column({ type: 'text', nullable: true })
  ai_feedback: string;

  @Column({ type: 'int', default: 0 })
  score: number;

  @Column({ type: 'int', default: 0 })
  total_points: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  percentage: number;

  @Column({ type: 'enum', enum: ['excellent', 'good', 'passed', 'failed'] })
  status: 'excellent' | 'good' | 'passed' | 'failed';

  @Column({ type: 'int', nullable: true })
  time_spent_seconds: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  submitted_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  graded_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.assessment_attempts, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => ComprehensiveAssessment, assessment => assessment.attempts, { onDelete: 'CASCADE' })
  assessment: ComprehensiveAssessment;

  @OneToMany(() => AssessmentPreliminaryQuestion, question => question.attempt)
  preliminary_questions: AssessmentPreliminaryQuestion[];

  @OneToMany(() => AssessmentAdvancedExercise, exercise => exercise.attempt)
  advanced_exercises: AssessmentAdvancedExercise[];
}