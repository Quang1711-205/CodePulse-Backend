// src/entities/review-quiz-attempts.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';

@Entity('review_quiz_attempts')
@Index(['user', 'quiz', 'completed_at'])
export class ReviewQuizAttempt {
  @PrimaryGeneratedColumn()
  attempt_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  review_quiz_id: number;

  @Column({ type: 'int' })
  score: number;

  @Column({ type: 'int' })
  total_points: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  percentage: number;

  @Column({ type: 'enum', enum: ['excellent', 'good', 'passed', 'failed'] })
  status: 'excellent' | 'good' | 'passed' | 'failed';

  @Column({ type: 'int', nullable: true })
  time_spent_seconds: number;

  @CreateDateColumn()
  started_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.quiz_attempts, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => LessonReviewQuiz, quiz => quiz.attempts, { onDelete: 'CASCADE' })
  quiz: LessonReviewQuiz;

  @OneToMany(() => ReviewQuizAnswer, answer => answer.attempt)
  answers: ReviewQuizAnswer[];
}