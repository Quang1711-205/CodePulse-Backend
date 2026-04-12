import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { CourseSection } from '../../course_premium/entities/course-section.entity';

export type TriggerType =
  | 'assessment' | 'weekly_challenge' | 'mini_quiz'
  | 'placement'  | 'ai_suggest'       | 'manual';

@Entity('roadmap_update_log')
export class RoadmapUpdateLog {
  @PrimaryGeneratedColumn()
  log_id: number;

  @Column()
  user_id: number;

  @Column()
  section_id: number;

  @Column({ length: 20 })
  old_status: string;

  @Column({ length: 20 })
  new_status: string;

  @Column({
    type: 'enum',
    enum: ['assessment','weekly_challenge','mini_quiz','placement','ai_suggest','manual'],
  })
  trigger_type: TriggerType;

  @Column({ nullable: true })
  trigger_ref_id: number | null; // result_id

  @Column({ type: 'tinyint', nullable: true })
  score_at_change: number | null;

  @Column({ length: 255, nullable: true })
  reason_note: string | null;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => CourseSection)
  @JoinColumn({ name: 'section_id' })
  section: CourseSection;
}