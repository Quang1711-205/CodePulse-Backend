// src/entities/common-mistakes.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { Exercise } from './exercise.entity';
import { HintUsage } from './hint-usage.entity';
import { OneToMany } from 'typeorm';

@Entity('common_mistakes')
@Index(['exercise'])
export class CommonMistake {
  @PrimaryGeneratedColumn()
  mistake_id: number;

  @Column({ type: 'int' })
  exercise_id: number;

  @Column({ type: 'text' })
  mistake_description: string;

  @Column({ type: 'text', nullable: true })
  correction_hint: string;

  @Column({ type: 'text', nullable: true })
  example_code: string;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  // Relations
  @ManyToOne(() => Exercise, exercise => exercise.common_mistakes, { onDelete: 'CASCADE' })
  exercise: Exercise;

  @OneToMany(() => HintUsage, usage => usage.mistake)
  hint_usages: HintUsage[];
}