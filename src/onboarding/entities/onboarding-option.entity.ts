import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { OnboardingQuestion } from './onboarding-question.entity';

@Entity({ name: 'onboarding_options' })
export class OnboardingOption {
  @PrimaryGeneratedColumn()
  option_id: number;

  @Column()
  question_id: number;

  @Column({ length: 200 })
  option_text: string;

  @Column({ length: 10, nullable: true })
  emoji: string | null;

  @Column({ length: 200, nullable: true })
  topic_tags: string | null; // CSV: "oop,collection"

  @Column({ length: 50, nullable: true })
  value_key: string | null; // "oop" | "stream" | ...

  @Column({ default: 0 })
  display_order: number;

  @Column({
    type: 'enum',
    enum: ['skip', 'focus', 'normal'],
    nullable: true,
    default: null,
  })
  roadmap_action: 'skip' | 'focus' | 'normal' | null;

  // Relations
  @ManyToOne(() => OnboardingQuestion, (q) => q.options)
  @JoinColumn({ name: 'question_id' })
  question: OnboardingQuestion;
}