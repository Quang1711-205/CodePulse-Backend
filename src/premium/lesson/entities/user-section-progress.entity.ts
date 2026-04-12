import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('user_section_progress')
export class UserSectionProgress {
  @PrimaryGeneratedColumn()
  sp_id: number;
 
  @Column() user_id: number;
  @Column() section_id: number;
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 }) completion_pct: number;
  @Column({ default: 0 }) exercises_done: number;
  @Column({ default: 0 }) total_exercises: number;
  @Column({ nullable: true }) best_score: number;
  @Column({ default: 0 }) is_completed: number;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) started_at: Date;
  @Column({ type: 'timestamp', nullable: true }) completed_at: Date;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) last_accessed: Date;
}