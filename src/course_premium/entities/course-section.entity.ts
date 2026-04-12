import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, OneToMany, JoinColumn, CreateDateColumn,
} from 'typeorm';
import { Course } from './course.entity';

@Entity({ name: 'course_sections' })
export class CourseSection {
  @PrimaryGeneratedColumn()
  section_id: number;

  @Column()
  course_id: number;

  @Column({ length: 150 })
  section_name: string;

  @Column({ length: 150 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ length: 50 })
  topic_tag: string; // intro | oop | collection | exception | stream | file_io | thread | test | ds_algo | generics

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  estimated_hours: number | null;

  @Column({ type: 'tinyint', default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Course, (course) => course.sections)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}