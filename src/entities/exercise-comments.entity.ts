// src/entities/exercise-comments.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { Challenge } from './challenges.entity';
import { CommentLike } from './comment-likes.entity';

@Entity('exercise_comments')
@Index(['exercise', 'created_at'])
@Index(['challenge', 'created_at'])
@Index(['user'])
export class ExerciseComment {
  @PrimaryGeneratedColumn()
  comment_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int', nullable: true })
  exercise_id: number;

  @Column({ type: 'int', nullable: true })
  challenge_id: number;

  @Column({ type: 'text' })
  comment_text: string;

  @Column({ type: 'text', nullable: true })
  code_snippet: string;

  @Column({ length: 255, nullable: true })
  github_link: string;

  @Column({ type: 'int', nullable: true })
  parent_comment_id: number;

  @Column({ type: 'int', default: 0 })
  likes_count: number;

  @Column({ type: 'boolean', default: false })
  is_flagged: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.comments, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.comments, { onDelete: 'CASCADE' })
  exercise: Exercise;

  @ManyToOne(() => Challenge, challenge => challenge.comments, { onDelete: 'CASCADE' })
  challenge: Challenge;

  @ManyToOne(() => ExerciseComment, comment => comment.parent_comment, { onDelete: 'CASCADE' })
  parent_comment: ExerciseComment;

  @OneToMany(() => ExerciseComment, comment => comment.parent_comment)
  replies: ExerciseComment[];

  @OneToMany(() => CommentLike, like => like.comment)
  likes: CommentLike[];
}