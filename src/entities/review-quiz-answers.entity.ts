// src/entities/review-quiz-answers.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { ReviewQuizAttempt } from './review-quiz-attempts.entity';
import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizOption } from './review-quiz-options.entity';

@Entity('review_quiz_answers')
@Index(['attempt'])
export class ReviewQuizAnswer {
  @PrimaryGeneratedColumn()
  answer_id: number;

  @Column({ type: 'int' })
  attempt_id: number;

  @Column({ type: 'int' })
  question_id: number;

  @Column({ type: 'int', nullable: true })
  selected_option_id: number;

  @Column({ type: 'boolean', default: false })
  is_correct: boolean;

  @Column({ type: 'int', default: 0 })
  points_earned: number;

  @CreateDateColumn()
  answered_at: Date;

  // Relations
  @ManyToOne(() => ReviewQuizAttempt, attempt => attempt.answers, { onDelete: 'CASCADE' })
  attempt: ReviewQuizAttempt;

  @ManyToOne(() => ReviewQuizQuestion, question => question.answers, { onDelete: 'CASCADE' })
  question: ReviewQuizQuestion;

  @ManyToOne(() => ReviewQuizOption, option => option.answers, { onDelete: 'SET NULL' })
  selected_option: ReviewQuizOption;
}