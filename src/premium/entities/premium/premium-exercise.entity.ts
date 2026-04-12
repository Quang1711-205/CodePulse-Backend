import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

/**
 * Maps to `exercises` in learn_code_premium
 *
 * Dùng với connection name 'premium':
 *   @InjectRepository(PremiumExercise, 'premium')
 *   repo: Repository<PremiumExercise>
 */
@Entity({ name: 'exercises', database: undefined }) // connection chỉ định qua forFeature(..., 'premium')
export class PremiumExercise {
  @PrimaryGeneratedColumn()
  exercise_id: number;

  /** NULL = bài luyện tập tự do */
  @Column({ nullable: true, type: 'int' })
  lesson_id: number | null;

  /** NULL = bài độc lập */
  @Column({ nullable: true, type: 'int' })
  section_id: number | null;

  @Column()
  course_id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 200 })
  slug: string;

  /** Markdown — đề bài đầy đủ */
  @Column({ type: 'longtext' })
  description: string;

  @Column({ type: 'text', nullable: true })
  input_format: string | null;

  @Column({ type: 'text', nullable: true })
  output_format: string | null;

  /** VD: n <= 10^5 */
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
    default: 'lesson_exercise',
  })
  exercise_type: 'lesson_exercise' | 'free_practice' | 'challenge' | 'assessment';

  @Column({ length: 20, default: 'java' })
  language_code: string;

  /** Code template cho user */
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

  /** Map với section topic_tag */
  @Column({ length: 50, nullable: true })
  topic_tag: string | null;

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'tinyint', width: 1, default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}