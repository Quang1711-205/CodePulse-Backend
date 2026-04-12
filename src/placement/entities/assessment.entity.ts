import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { Course }        from '../../course_premium/entities/course.entity';
import { CourseSection } from '../../course_premium/entities/course-section.entity';

export type AssessmentType =
  | 'placement' | 'section_test' | 'weekly' | 'challenge_weekly' | 'mini_quiz';

@Entity('assessments')
export class Assessment {
  @PrimaryGeneratedColumn()
  assessment_id: number;

  @Column()
  course_id: number;

  @Column({ nullable: true })
  section_id: number | null;

  @Column({ length: 200 })
  title: string;

  @Column({
    type: 'enum',
    enum: ['placement', 'section_test', 'weekly', 'challenge_weekly', 'mini_quiz'],
  })
  assessment_type: AssessmentType;

  @Column({ default: 30 })
  time_limit_min: number;

  @Column({ default: 70 })
  passing_score: number;

  @Column({ default: 50 })
  xp_reward: number;

  @Column({ default: 1 })
  is_active: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Course)
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => CourseSection, { nullable: true })
  @JoinColumn({ name: 'section_id' })
  section: CourseSection;
}