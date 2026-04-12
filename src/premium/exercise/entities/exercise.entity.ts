import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

/** Maps to the `exercises` table in learn_code_premium */
@Entity('exercises')
export class Exercise {
  @PrimaryGeneratedColumn()
  exercise_id: number;

  @Column({ nullable: true })
  lesson_id: number | null;

  @Column({ nullable: true })
  section_id: number | null;

  @Column()
  course_id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 200, unique: true })
  slug: string;

  @Column({ type: 'longtext' })
  description: string;

  @Column({ type: 'text', nullable: true })
  input_format: string | null;

  @Column({ type: 'text', nullable: true })
  output_format: string | null;

  @Column({ type: 'text', nullable: true })
  constraints: string | null;

  @Column({ type: 'text', nullable: true })
  sample_input: string | null;

  @Column({ type: 'text', nullable: true })
  sample_output: string | null;

  @Column({ type: 'text', nullable: true })
  explanation: string | null;

  @Column({ type: 'enum', enum: ['easy', 'medium', 'hard'], default: 'easy' })
  difficulty: 'easy' | 'medium' | 'hard';

  @Column({
    type: 'enum',
    enum: ['lesson_exercise', 'free_practice', 'challenge', 'assessment'],
    default: 'free_practice',
  })
  exercise_type: string;

  @Column({ length: 20, default: 'java' })
  language_code: string;

  @Column({ type: 'text', nullable: true })
  initial_code: string | null;

  @Column({ default: 2 })
  time_limit_sec: number;

  @Column({ default: 256 })
  memory_limit_mb: number;

  @Column({ default: 10 })
  xp_reward: number;

  @Column({ default: 1 })
  hint_cost: number;

  @Column({ default: 100 })
  max_score: number;

  @Column({ length: 50, nullable: true })
  topic_tag: string | null;

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'tinyint', default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
