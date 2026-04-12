import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { PaymentOrderItem } from '../../payment/entities/payment-order-item.entity';
import { CourseSection }    from './course-section.entity';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

@Entity({ name: 'courses' })   // dùng connection 'premium'
export class Course {
  @PrimaryGeneratedColumn()
  course_id: number;

  @Column({ length: 20 })
  language_code: string;       // java | python | cpp | javascript

  @Column({ length: 150 })
  course_name: string;

  @Column({ length: 150, unique: true })
  slug: string;

  @Column({ length: 300, nullable: true })
  short_desc: string;

  @Column({ type: 'text', nullable: true })
  full_desc: string;

  @Column({ length: 500, nullable: true })
  thumbnail_url: string;

  @Column({ type: 'decimal', precision: 12, scale: 0, default: 0 })
  price: number;

  @Column({ type: 'decimal', precision: 12, scale: 0, nullable: true })
  original_price: number;

  @Column({ default: 1 })
  is_paid: number;             // 0 = free, 1 = có phí

  @Column({
    type: 'enum',
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  })
  difficulty_level: DifficultyLevel;

  @Column({ nullable: true })
  estimated_hours: number;

  @Column({ default: 0 })
  total_sections: number;

  @Column({ default: 0 })
  total_lessons: number;

  @Column({ default: 0 })
  total_exercises: number;

  @Column({ default: 1 })
  is_active: number;

  @Column({ default: 0 })
  display_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => PaymentOrderItem, (item) => item.course)
  order_items: PaymentOrderItem[];

  @OneToMany(() => CourseSection, (section) => section.course)
  sections: CourseSection[];
}