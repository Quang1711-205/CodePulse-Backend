import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PremiumCourseSection } from './premium-course-section.entity';

/**
 * Maps to `lessons` in learn_code_premium
 */
@Entity('lessons')
export class PremiumLesson {
  @PrimaryGeneratedColumn()
  lesson_id: number;

  @Column()
  section_id: number;

  @Column({ length: 200 })
  lesson_title: string;

  @Column({ length: 200 })
  slug: string;

  /** Markdown / HTML */
  @Column({ type: 'longtext' })
  content: string;

  @Column({ default: 20 })
  estimated_minutes: number;

  @Column({ default: 10 })
  xp_reward: number;

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'tinyint', width: 1, default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => PremiumCourseSection, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: PremiumCourseSection;
}