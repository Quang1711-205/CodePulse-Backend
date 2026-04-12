import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Assessment } from './assessment.entity';

export interface TopicBreakdownItem {
  score: number;       // 0-100
  total: number;       // tổng câu hỏi topic đó
  correct: number;
}

export interface RoadmapUpdateItem {
  section_id : number;
  old_status : string;
  new_status : string;
  reason     : string;
}

@Entity('assessment_results')
export class AssessmentResult {
  @PrimaryGeneratedColumn()
  result_id: number;

  @Column()
  user_id: number;

  @Column()
  assessment_id: number;

  @Column({ type: 'tinyint' })
  score: number; // 0-100

  @Column({ nullable: true })
  total_questions: number;

  @Column({ nullable: true })
  correct_answers: number;

  @Column({ nullable: true })
  time_spent_sec: number;

  @Column({ default: 0 })
  passed: number; // 0|1

  /**
   * { oop: { score:70, total:3, correct:2 }, collection: {...} }
   */
  @Column({ type: 'json', nullable: true })
  topic_breakdown: Record<string, TopicBreakdownItem> | null;

  /**
   * [{ section_id, old_status, new_status, reason }]
   */
  @Column({ type: 'json', nullable: true })
  roadmap_updates: RoadmapUpdateItem[] | null;

  @Column({ type: 'text', nullable: true })
  ai_feedback: string | null;

  @Column({ default: 0 })
  xp_earned: number;

  @CreateDateColumn()
  submitted_at: Date;

  // Relations
  @ManyToOne(() => Assessment)
  @JoinColumn({ name: 'assessment_id' })
  assessment: Assessment;
}