// src/entities/exercises.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Lesson } from './lesson.entity';
import { ExerciseStep } from './exercise-steps.entity';
import { CommonMistake } from './common-mistakes.entity';
import { ExerciseSolution } from './exercise-solution.entity';
import { TestCase } from './test-case.entity';
import { ExerciseSubmission } from './exercise-submissions.entity';
import { HintUsage } from './hint-usage.entity';
import { ExerciseComment } from './exercise-comments.entity';
import { ChatbotKnowledgeBase } from './chatbot-knowledge-base.entity';
import { User } from './user.entity';
import { JoinColumn } from 'typeorm';
import { UserExercise } from './user-exercise.entity';
import { ChatHistory } from './chat-history.entity';

@Entity('exercises')
@Index(['lesson', 'display_order'])
export class Exercise {
  @PrimaryGeneratedColumn()
  exercise_id: number;

  @Column({ type: 'int' })
  lesson_id: number;

  @Column({ length: 200 })
  exercise_title: string;

  @Column({ type: 'text' })
  problem_description: string;

  @Column({ type: 'text', nullable: true })
  input_format: string;

  @Column({ type: 'text', nullable: true })
  output_format: string;

  @Column({ type: 'text', nullable: true })
  constraints: string;

  @Column({ type: 'text', nullable: true })
  sample_input: string;

  @Column({ type: 'text', nullable: true })
  sample_output: string;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ type: 'enum', enum: ['easy', 'medium', 'hard'] })
  difficulty: 'easy' | 'medium' | 'hard';

  @Column({ type: 'text', nullable: true })
  initial_code: string;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'int', default: 5 })
  xp_reward: number;

  @Column({ type: 'int', default: 1 })
  hint_cost: number;

  @Column({ type: 'int', default: 100 })
  max_score: number;

  @Column({ type: 'int', default: 2 })
  time_limit_seconds: number;

  @Column({ type: 'int', default: 256 })
  memory_limit_mb: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => UserExercise, userExercise => userExercise.exercise)
  userExercises: UserExercise[];

  @ManyToOne(() => User, user => user.exercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Lesson, lesson => lesson.exercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;

  @OneToMany(() => ExerciseStep, step => step.exercise)
  steps: ExerciseStep[];

  @OneToMany(() => CommonMistake, mistake => mistake.exercise)
  common_mistakes: CommonMistake[];

  @OneToMany(() => ExerciseSolution, solution => solution.exercise)
  solution: ExerciseSolution;

  @OneToMany(() => TestCase, test_case => test_case.exercise)
  test_cases: TestCase[];

  @OneToMany(() => ExerciseSubmission, submission => submission.exercise)
  submissions: ExerciseSubmission[];

  @OneToMany(() => HintUsage, usage => usage.exercise)
  hint_usages: HintUsage[];

  @OneToMany(() => ExerciseComment, comment => comment.exercise)
  comments: ExerciseComment[];

  @OneToMany(() => ChatbotKnowledgeBase, kb => kb.related_exercise)
  knowledge_bases: ChatbotKnowledgeBase[];

  @OneToMany(() => ChatHistory, chat => chat.exercise)
  chat_histories: ChatHistory[];
}