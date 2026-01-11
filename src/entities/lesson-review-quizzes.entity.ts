// src/entities/lesson-review-quizzes.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Lesson } from './lesson.entity';
import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizAttempt } from './review-quiz-attempts.entity';
import { JoinColumn } from 'typeorm';

@Entity('lesson_review_quizzes')
@Index(['lesson'])
export class LessonReviewQuiz {
  @PrimaryGeneratedColumn()
  review_quiz_id: number;

  @Column({ type: 'int' })
  lesson_id: number;

  @Column({ length: 200 })
  quiz_title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', default: 10 })
  time_limit_minutes: number;

  @Column({ type: 'int', default: 70 })
  passing_score: number;

  @Column({ type: 'int', default: 10 })
  xp_reward: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Lesson, lesson => lesson.review_quizzes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;

  @OneToMany(() => ReviewQuizQuestion, question => question.quiz)
  questions: ReviewQuizQuestion[];

  @OneToMany(() => ReviewQuizAttempt, attempt => attempt.quiz)
  attempts: ReviewQuizAttempt[];
}