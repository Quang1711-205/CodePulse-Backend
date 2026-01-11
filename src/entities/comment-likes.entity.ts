// src/entities/comment-likes.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { ExerciseComment } from './exercise-comments.entity';

@Entity('comment_likes')
export class CommentLike {
  @PrimaryGeneratedColumn()
  like_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  comment_id: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.comment_likes, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => ExerciseComment, comment => comment.likes, { onDelete: 'CASCADE' })
  comment: ExerciseComment;
}