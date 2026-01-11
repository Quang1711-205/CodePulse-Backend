// src/entities/review-quiz-questions.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany } from 'typeorm';
import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { ReviewQuizOption } from './review-quiz-options.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';

@Entity('review_quiz_questions')
@Index(['quiz', 'display_order'])
export class ReviewQuizQuestion {
  @PrimaryGeneratedColumn()
  question_id: number;

  @Column({ type: 'int' })
  review_quiz_id: number;

  @Column({ type: 'text' })
  question_text: string;

  @Column({ type: 'text', nullable: true })
  code_snippet: string;

  @Column({ type: 'int', default: 1 })
  points: number;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  // Relations
  @ManyToOne(() => LessonReviewQuiz, quiz => quiz.questions, { onDelete: 'CASCADE' })
  quiz: LessonReviewQuiz;

  @OneToMany(() => ReviewQuizOption, option => option.question)
  options: ReviewQuizOption[];

  @OneToMany(() => ReviewQuizAnswer, answer => answer.question)
  answers: ReviewQuizAnswer[];
}