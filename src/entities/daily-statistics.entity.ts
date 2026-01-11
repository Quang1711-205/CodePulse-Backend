// src/entities/daily-statistics.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn } from 'typeorm';

@Entity('daily_statistics')
@Index(['stat_date'])
export class DailyStatistic {
  @PrimaryGeneratedColumn()
  stat_id: number;

  @Column({ type: 'date', unique: true })
  stat_date: Date;

  @Column({ type: 'int', default: 0 })
  total_users: number;

  @Column({ type: 'int', default: 0 })
  active_users: number;

  @Column({ type: 'int', default: 0 })
  new_users: number;

  @Column({ type: 'int', default: 0 })
  total_submissions: number;

  @Column({ type: 'int', default: 0 })
  total_quiz_attempts: number;

  @Column({ type: 'int', default: 0 })
  total_assessment_attempts: number;

  @Column({ type: 'int', default: 0 })
  total_challenges_completed: number;

  @Column({ type: 'int', default: 0 })
  total_xp_earned: number;

  @CreateDateColumn()
  created_at: Date;
}