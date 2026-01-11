// src/entities/lessons.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { PathSection } from './path-sections.entity';
import { Exercise } from './exercise.entity';
import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { UserLessonProgress } from './user-lesson-progress.entity';
import { ChatHistory } from './chat-history.entity';
import { ChatbotKnowledgeBase } from './chatbot-knowledge-base.entity';
import { Challenge } from './challenges.entity';
import { JoinColumn } from 'typeorm';

@Entity('lessons')
@Index(['section', 'display_order'])
export class Lesson {
  @PrimaryGeneratedColumn()
  lesson_id: number;

  @Column({ type: 'int' })
  section_id: number;

  @Column({ length: 200 })
  lesson_title: string;

  @Column({ type: 'text' })
  lesson_content: string;

  @Column({ type: 'int', nullable: true })
  estimated_minutes: number;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'int', default: 10 })
  xp_reward: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => PathSection, section => section.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: PathSection;

  @OneToMany(() => Exercise, exercise => exercise.lesson)
  exercises: Exercise[];

  @OneToMany(() => LessonReviewQuiz, quiz => quiz.lesson)
  review_quizzes: LessonReviewQuiz[];

  @OneToMany(() => UserLessonProgress, progress => progress.lesson)
  user_progresses: UserLessonProgress[];

  @OneToMany(() => ChatHistory, history => history.lesson)
  chat_histories: ChatHistory[];

  @OneToMany(() => ChatbotKnowledgeBase, kb => kb.related_lesson)
  knowledge_bases: ChatbotKnowledgeBase[];

  @OneToMany(() => Challenge, challenge => challenge.lesson)
  challenges: Challenge[];

}