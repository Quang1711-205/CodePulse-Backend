import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('user_lesson_progress')
export class UserLessonProgress {
  @PrimaryGeneratedColumn()
  lp_id: number;
 
  @Column() user_id: number;
  @Column() lesson_id: number;
  @Column({ default: 0 }) theory_viewed: number;
  @Column({ default: 0 }) quiz_completed: number;
  @Column({ default: 0 }) is_completed: number;
  @Column({ default: 0 }) time_spent_min: number;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) started_at: Date;
  @Column({ type: 'timestamp', nullable: true }) completed_at: Date;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) last_accessed: Date;
}