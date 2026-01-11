// src/entities/course-ratings.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';
import { Check } from 'typeorm';
import { JoinColumn } from 'typeorm';

@Entity('course_ratings')
@Index(['path', 'rating'])
export class CourseRating {
  @PrimaryGeneratedColumn()
  rating_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  path_id: number;

  @Check(`rating >= 1 AND rating <= 5`)
  @Column({ type: 'decimal', precision: 2, scale: 1})
  rating: number;

  @Column({ type: 'text', nullable: true })
  review_text: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.ratings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => LearningPath, path => path.ratings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'path_id' })
  path: LearningPath;
}