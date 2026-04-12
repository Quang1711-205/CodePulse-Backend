import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn,
} from 'typeorm';

export interface OnboardingAnswersJson {
  goal?     : string;
  time?     : string;
  style?    : string;
  knowledge?: Record<string, { value_key: string; roadmap_action: string }>;
}

@Entity({ name: 'user_onboarding_answers' })
export class UserOnboardingAnswer {
  @PrimaryGeneratedColumn()
  answer_id: number;

  @Column()
  user_id: number;

  @Column()
  course_id: number;

  @Column({ type: 'json' })
  answers_json: OnboardingAnswersJson;

  @CreateDateColumn()
  completed_at: Date;

  @Column({ type: 'tinyint', default: 1 })
  version: number;
}