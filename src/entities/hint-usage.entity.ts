// src/entities/hint-usage.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { ExerciseStep } from './exercise-steps.entity';
import { CommonMistake } from './common-mistakes.entity';

@Entity('hint_usage')
@Index(['user', 'exercise'])
export class HintUsage {
  @PrimaryGeneratedColumn()
  hint_usage_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  exercise_id: number;

  @Column({ type: 'int', nullable: true })
  step_id: number;

  @Column({ type: 'int', nullable: true })
  mistake_id: number;

  @Column({ type: 'enum', enum: ['step', 'mistake', 'ai_generated'] })
  hint_type: 'step' | 'mistake' | 'ai_generated';

  @Column({ type: 'text', nullable: true })
  hint_content: string;

  @Column({ type: 'int', default: 1 })
  points_spent: number;

  @CreateDateColumn()
  used_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.hint_usages, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.hint_usages, { onDelete: 'CASCADE' })
  exercise: Exercise;

  @ManyToOne(() => ExerciseStep, step => step.hint_usages, { onDelete: 'SET NULL' })
  step: ExerciseStep;

  @ManyToOne(() => CommonMistake, mistake => mistake.hint_usages, { onDelete: 'SET NULL' })
  mistake: CommonMistake;
}