// src/entities/user-challenges.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Challenge } from './challenges.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_challenges')
@Index(['user', 'status', 'is_completed'])
export class UserChallenge {
  @PrimaryGeneratedColumn()
  user_challenge_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  challenge_id: number;

  @Column({ type: 'int', default: 0 })
  progress_value: number;

  @Column({ type: 'enum', enum: ['not_started', 'in_progress', 'completed', 'failed'], default: 'not_started' })
  status: 'not_started' | 'in_progress' | 'completed' | 'failed';

  @Column({ type: 'boolean', default: false })
  is_completed: boolean;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  failed_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.challenges, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Challenge, challenge => challenge.user_challenges, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'challenge_id' })
  challenge: Challenge;
}