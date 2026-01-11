// src/entities/review-quiz-options.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';

@Entity('review_quiz_options')
export class ReviewQuizOption {
  @PrimaryGeneratedColumn()
  option_id: number;

  @Column({ type: 'int' })
  question_id: number;

  @Column({ type: 'text' })
  option_text: string;

  @Column({ type: 'boolean', default: false })
  is_correct: boolean;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  // Relations
  @ManyToOne(() => ReviewQuizQuestion, question => question.options, { onDelete: 'CASCADE' })
  question: ReviewQuizQuestion;

  @OneToMany(() => ReviewQuizAnswer, answer => answer.selected_option)
  answers: ReviewQuizAnswer[];
}