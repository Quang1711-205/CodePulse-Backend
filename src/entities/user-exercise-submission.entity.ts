import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';

@Entity('user_exercise_submissions')
export class UserExerciseSubmission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'exercise_id' })
  exerciseId: number;

  @Column('text', { name: 'code_submitted' })
  codeSubmitted: string;

  @Column('text', { nullable: true })
  feedback: string;

  @Column({ type: 'enum', enum: ['pass', 'fail'], default: 'fail' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, user => user.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;
}