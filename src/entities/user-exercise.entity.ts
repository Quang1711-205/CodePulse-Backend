import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { UserExerciseSubmission } from './user-exercise-submission.entity';

@Entity('user_exercises')
export class UserExercise {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'exercise_id' })
  exerciseId: number;

  @Column({ type: 'enum', enum: ['not_started', 'completed'], default: 'not_started' })
  status: string;

  @Column({ name: 'last_submission_id', nullable: true })
  lastSubmissionId: number;

  @Column('text', { name: 'code_submitted', nullable: true })
  codeSubmitted: string;

  @Column('text', { nullable: true })
  feedback: string;

  @Column({ name: 'attempts_count', default: 0 })
  attemptsCount: number;

  @Column({ name: 'first_submitted_at', nullable: true })
  firstSubmittedAt: Date;

  @Column({ name: 'last_submitted_at', nullable: true })
  lastSubmittedAt: Date;

  @ManyToOne(() => User, user => user.exercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.userExercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  @ManyToOne(() => UserExerciseSubmission, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'last_submission_id' })
  lastSubmission: UserExerciseSubmission;
}