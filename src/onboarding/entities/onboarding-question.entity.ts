import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, OneToMany, JoinColumn,
} from 'typeorm';
import { Course }           from '../../course_premium/entities/course.entity';
import { OnboardingOption } from './onboarding-option.entity';

@Entity({ name: 'onboarding_questions' })
export class OnboardingQuestion {
  @PrimaryGeneratedColumn()
  question_id: number;

  @Column()
  course_id: number;

  @Column({ length: 300 })
  question_text: string;

  @Column({ length: 200, nullable: true })
  hint_text: string | null;

  @Column({ type: 'enum', enum: ['single', 'multi'], default: 'single' })
  answer_type: 'single' | 'multi';

  @Column({ default: 0 })
  display_order: number;

  @Column({ type: 'tinyint', default: 1 })
  is_active: number;

  @Column({ nullable: true })
  section_id: number | null;  // null = câu sở thích, có số = câu kiến thức

  @Column({
    type: 'enum',
    enum: ['preference', 'knowledge'],
    default: 'preference',
  })
  question_group: 'preference' | 'knowledge';

  // Relations
  @ManyToOne(() => Course)
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @OneToMany(() => OnboardingOption, (opt) => opt.question, { eager: true })
  options: OnboardingOption[];
}