// src/entities/weekly-leaderboard.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('weekly_leaderboard')
@Index('idx_week_start_xp', ['week_start_date', 'weekly_xp'])
export class WeeklyLeaderboard {
  @PrimaryGeneratedColumn()
  weekly_rank_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'date' })
  week_start_date: Date;

  @Column({ type: 'date' })
  week_end_date: Date;

  @Column({ type: 'int', default: 0 })
  weekly_xp: number;

  @Column({ type: 'int', nullable: true })
  rank_position: number;

  @UpdateDateColumn()
  last_updated: Date;

  // Relations
  @ManyToOne(() => User, user => user.weekly_leaderboards, { onDelete: 'CASCADE' })
  user: User;
}