// src/entities/user-section-progress.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { PathSection } from './path-sections.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_section_progress')
@Index(['user', 'section'])
export class UserSectionProgress {
  @PrimaryGeneratedColumn()
  section_progress_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  section_id: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  completion_percentage: number;

  @Column({ type: 'boolean', default: false })
  is_completed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.section_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => PathSection, section => section.user_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: PathSection;
}