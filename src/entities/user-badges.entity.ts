// src/entities/user-badges.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { Badge } from './badges.entity';
import { CreateDateColumn } from 'typeorm';

@Entity('user_badges')
@Index(['user', 'earned_at'])
export class UserBadge {
  @PrimaryGeneratedColumn()
  user_badge_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  badge_id: number;

  @CreateDateColumn()
  earned_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.badges, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Badge, badge => badge.user_badges, { onDelete: 'CASCADE' })
  badge: Badge;
}