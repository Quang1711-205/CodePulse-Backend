import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PremiumCourse } from './premium-course.entity';

/**
 * Maps to `course_sections` in learn_code_premium
 *
 * topic_tag values: intro|oop|collection|exception|stream|file_io|thread|test|ds_algo|generics
 */
@Entity('course_sections')
export class PremiumCourseSection {
  @PrimaryGeneratedColumn()
  section_id: number;

  @Column()
  course_id: number;

  /** VD: OOP - Lập trình hướng đối tượng */
  @Column({ length: 150 })
  section_name: string;

  @Column({ length: 150 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** intro|oop|collection|exception|stream|file_io|thread|test|ds_algo|generics */
  @Column({ length: 50 })
  topic_tag: string;

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  estimated_hours: number | null;

  @Column({ type: 'tinyint', width: 1, default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => PremiumCourse, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: PremiumCourse;
}