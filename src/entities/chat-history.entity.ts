// src/entities/chat-history.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { Lesson } from './lesson.entity';

@Entity('chat_history')
@Index(['user', 'created_at'])
export class ChatHistory {
  @PrimaryGeneratedColumn()
  chat_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'enum', enum: ['user', 'bot'] })
  message_type: 'user' | 'bot';

  @Column({ type: 'text' })
  message_content: string;

  @Column({ type: 'boolean', default: true })
  is_from_db: boolean;

  @Column({ length: 50, nullable: true })
  ai_model: string;

  @Column({ type: 'boolean', nullable: true })
  is_helpful: boolean;

  @Column({ type: 'text', nullable: true })
  feedback_comment: string;

  @Column({ type: 'int', nullable: true })
  exercise_id: number;

  @Column({ type: 'int', nullable: true })
  lesson_id: number;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.chat_histories, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Exercise, exercise => exercise.chat_histories, { onDelete: 'SET NULL' })
  exercise: Exercise;

  @ManyToOne(() => Lesson, lesson => lesson.chat_histories, { onDelete: 'SET NULL' })
  lesson: Lesson;
}