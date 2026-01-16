// src/entities/user-streaks.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_streaks')
export class UserStreak {
  @PrimaryGeneratedColumn()
  streak_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int', default: 0 })
  current_streak_days: number;

  @Column({ type: 'int', default: 0 })
  longest_streak_days: number;

  @Column({ type: 'date', nullable: true })
  last_activity_date: Date;

  // Relations
  @ManyToOne(() => User, user => user.streak, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}