// src/entities/global-leaderboard.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { JoinColumn } from 'typeorm';

@Entity()
export class GlobalLeaderboard {
  @PrimaryGeneratedColumn()
  rank_id: number;

  @Column({ type: 'int' })
  @Index('idx_user_id') 
  user_id: number;

  @Column({ type: 'int' })
  @Index('idx_total_xp')
  total_xp: number;

  @Column({ type: 'int', nullable: true })
  rank_position: number;

  @UpdateDateColumn()
  last_updated: Date;

  // Relations
  @ManyToOne(() => User, user => user.global_leaderboard, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}