// src/entities/exercise-solutions.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Exercise } from './exercise.entity';

@Entity('exercise_solutions')
export class ExerciseSolution {
  @PrimaryGeneratedColumn()
  solution_id: number;

  @Column({ type: 'int', unique: true })
  exercise_id: number;

  @Column({ type: 'text' })
  final_solution: string;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ length: 50, nullable: true })
  time_complexity: string;

  @Column({ length: 50, nullable: true })
  space_complexity: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Exercise, exercise => exercise.solution, { onDelete: 'CASCADE' })
  exercise: Exercise;
}