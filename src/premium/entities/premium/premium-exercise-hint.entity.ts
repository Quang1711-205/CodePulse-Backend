import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PremiumExercise } from './premium-exercise.entity';

/**
 * Maps to `exercise_hints` in learn_code_premium
 */
@Entity('exercise_hints')
export class PremiumExerciseHint {
  @PrimaryGeneratedColumn()
  hint_id: number;

  @Column()
  exercise_id: number;

  @Column({ type: 'text' })
  hint_text: string;

  /** Số hint point cần để mở */
  @Column({ default: 1 })
  hint_cost: number;

  @Column({ default: 1 })
  display_order: number;

  @ManyToOne(() => PremiumExercise, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: PremiumExercise;
}