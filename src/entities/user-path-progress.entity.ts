// src/entities/user-path-progress.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_path_progress')
@Index(['user', 'path'])
export class UserPathProgress {
  @PrimaryGeneratedColumn()
  progress_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  path_id: number;

  @CreateDateColumn()
  started_at: Date;

  @UpdateDateColumn()
  last_accessed: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  completion_percentage: number;

  @Column({ type: 'int', default: 0 })
  total_xp_earned: number;

  @Column({ type: 'boolean', default: false })
  is_completed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.path_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => LearningPath, path => path.user_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'path_id' })
  path: LearningPath;
}