// src/entities/user-activity-logs.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_activity_logs')
@Index(['user', 'activity_type', 'created_at'])
@Index(['created_at'])
export class UserActivityLog {
  @PrimaryGeneratedColumn()
  log_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'enum', enum: [
    'login', 'logout', 'lesson_view', 'exercise_view', 'exercise_submit',
    'quiz_start', 'quiz_complete', 'assessment_start', 'assessment_complete',
    'hint_used', 'comment_posted', 'challenge_started', 'challenge_completed', 'badge_earned'
  ] })
  activity_type: string;

  @Column({ type: 'int', nullable: true })
  reference_id: number;

  @Column({ length: 50, nullable: true })
  reference_type: string;

  @Column({ length: 45, nullable: true })
  ip_address: string;

  @Column({ type: 'text', nullable: true })
  user_agent: string;

  @Column({ name: 'xp_earned', type: 'int', default: 0 })
  xpEarned: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.activity_logs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}