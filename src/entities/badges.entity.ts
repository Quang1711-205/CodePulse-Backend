// src/entities/badges.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Challenge } from './challenges.entity';
import { UserBadge } from './user-badges.entity';

@Entity('badges')
export class Badge {
  @PrimaryGeneratedColumn()
  badge_id: number;

  @Column({ length: 100 })
  badge_name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 255, nullable: true })
  icon_url: string;

  @Column({ type: 'enum', enum: ['bronze', 'silver', 'gold', 'platinum', 'special'] })
  badge_type: 'bronze' | 'silver' | 'gold' | 'platinum' | 'special';

  @Column({ length: 50, nullable: true })
  category: string;

  @Column({ type: 'text', nullable: true })
  requirement_description: string;

  @Column({ type: 'int', nullable: true })
  milestone_value: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @OneToMany(() => Challenge, challenge => challenge.badge)
  challenges: Challenge[];

  @OneToMany(() => UserBadge, user_badge => user_badge.badge)
  user_badges: UserBadge[];
}