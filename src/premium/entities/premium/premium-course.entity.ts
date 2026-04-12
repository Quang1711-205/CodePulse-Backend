import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Maps to `courses` in learn_code_premium
 */
@Entity('courses')
export class PremiumCourse {
  @PrimaryGeneratedColumn()
  course_id: number;

  /** java | python | cpp | javascript */
  @Column({ length: 20 })
  language_code: string;

  @Column({ length: 150 })
  course_name: string;

  @Column({ length: 150, unique: true })
  slug: string;

  @Column({ length: 300, nullable: true })
  short_desc: string | null;

  @Column({ type: 'text', nullable: true })
  full_desc: string | null;

  @Column({ length: 500, nullable: true })
  thumbnail_url: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 0, default: 0 })
  price: number;

  /** Giá gốc trước giảm */
  @Column({ type: 'decimal', precision: 12, scale: 0, nullable: true })
  original_price: number | null;

  /** 0 = free, 1 = có phí */
  @Column({ type: 'tinyint', width: 1, default: 1 })
  is_paid: number;

  @Column({
    type: 'enum',
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  })
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';

  @Column({ type: 'int', nullable: true })
  estimated_hours: number | null;

  @Column({ default: 0 })
  total_sections: number;

  @Column({ default: 0 })
  total_lessons: number;

  @Column({ default: 0 })
  total_exercises: number;

  @Column({ type: 'tinyint', width: 1, default: 1 })
  is_active: number;

  @Column({ default: 0 })
  display_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}