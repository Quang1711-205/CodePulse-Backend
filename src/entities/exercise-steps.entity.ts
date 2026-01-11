// src/entities/exercise-steps.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { Exercise } from './exercise.entity';
import { HintUsage } from './hint-usage.entity';
import { OneToMany } from 'typeorm';
import { JoinColumn } from 'typeorm';

@Entity('exercise_steps')
@Index(['exercise', 'step_number'])
export class ExerciseStep {
  @PrimaryGeneratedColumn()
  step_id: number;

  @Column({ type: 'int' })
  exercise_id: number;

  @Column({ type: 'int' })
  step_number: number;

  @Column({ type: 'text' })
  step_description: string;

  @Column({ type: 'text', nullable: true })
  hint_text: string;

  @Column({ type: 'text', nullable: true })
  code_at_step: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  // Relations
  @ManyToOne(() => Exercise, exercise => exercise.steps, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' }) 
  exercise: Exercise;

  @OneToMany(() => HintUsage, usage => usage.step)
  hint_usages: HintUsage[];
}