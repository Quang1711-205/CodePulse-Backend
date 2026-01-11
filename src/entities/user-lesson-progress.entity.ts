// src/entities/user-lesson-progress.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
import { JoinColumn } from 'typeorm';

@Entity('user_lesson_progress')
@Index(['user', 'lesson'])
export class UserLessonProgress {
  @PrimaryGeneratedColumn()
  lesson_progress_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  lesson_id: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'int', default: 0 })
  completed_exercises: number;

  @Column({ type: 'int', default: 0 })
  total_exercises: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  completion_percentage: number;

  @Column({ type: 'boolean', default: false })
  quiz_completed: boolean;

  @Column({ type: 'boolean', default: false })
  theory_viewed: boolean;

  @Column({ type: 'boolean', default: false })
  is_completed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  @UpdateDateColumn()
  last_accessed_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.lesson_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })  
  user: User;

  @ManyToOne(() => Lesson, lesson => lesson.user_progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' }) 
  lesson: Lesson;
}