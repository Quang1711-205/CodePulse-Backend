import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import { Course }         from '../../course_premium/entities/course.entity';
import { CourseSection } from 'src/course_premium/entities/course-section.entity';

export type RoadmapInitialStatus = 'focus' | 'normal' | 'skip';
export type RoadmapCurrentStatus =
  | 'focus' | 'normal' | 'skip'
  | 'weak' | 'needs_review' | 'strong';
export type RoadmapUpdateReason =
  | 'quiz_onboarding' | 'assessment' | 'weekly_challenge' | 'manual' | 'ai_suggest';

@Entity({ name: 'user_roadmap' })
export class UserRoadmap {
  @PrimaryGeneratedColumn()
  roadmap_id: number;

  @Column()
  user_id: number;

  @Column()
  course_id: number;

  @Column()
  section_id: number;

  // ── Level 1 (từ quiz) ─────────────────────────────────────────
  @Column({
    type: 'enum',
    enum: ['focus', 'normal', 'skip'],
    default: 'normal',
  })
  initial_status: RoadmapInitialStatus;

  // ── Level 2 (từ test/assessment) ─────────────────────────────
  @Column({
    type: 'enum',
    enum: ['focus', 'normal', 'skip', 'weak', 'needs_review', 'strong'],
    default: 'normal',
  })
  current_status: RoadmapCurrentStatus;

  @Column({ type: 'smallint', default: 0 })
  priority_order: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  estimated_hours: number | null;

  // ── Level 3 (scoring) ─────────────────────────────────────────
  @Column({ type: 'tinyint', nullable: true })
  mastery_score: number | null; // 0-100

  @Column({ type: 'tinyint', nullable: true })
  last_score: number | null;

  @Column({ type: 'smallint', default: 0 })
  attempt_count: number;

  @Column({ type: 'json', nullable: true })
  score_history: Array<{
    date  : string;
    score : number;
    total : number;
    source: 'assessment' | 'quiz' | 'challenge';
  }> | null;

  // ── Metadata ──────────────────────────────────────────────────
  @Column({
    type: 'enum',
    enum: ['quiz_onboarding', 'assessment', 'weekly_challenge', 'manual', 'ai_suggest'],
    nullable: true,
    default: 'quiz_onboarding',
  })
  last_updated_reason: RoadmapUpdateReason;

  @Column({ type: 'tinyint', default: 0 })
  is_locked: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations (lazy — không eager để tránh N+1)
  @ManyToOne(() => Course)
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => CourseSection)
  @JoinColumn({ name: 'section_id' })
  section: CourseSection;
}