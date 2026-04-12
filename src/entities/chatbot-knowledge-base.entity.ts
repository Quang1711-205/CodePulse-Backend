// src/entities/chatbot-knowledge-base.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { JoinColumn } from 'typeorm';

import { Lesson } from './lesson.entity';
import { Exercise } from './exercise.entity';
import { PathSection } from './path-sections.entity';


@Entity('chatbot_knowledge_base')
@Index('idx_keywords', ['question_keywords'], { fulltext: true })
@Index(['category', 'programming_language'])
@Index(['source_type', 'source_id'])
@Index(['difficulty_level'])
@Index(['sub_category'])
@Index(['related_section'])
export class ChatbotKnowledgeBase {
  @PrimaryGeneratedColumn()
  kb_id: number;

  @Column({ type: 'text' })
  question_keywords: string;

  @Column({ length: 500, nullable: true })
  question_pattern: string;

  @Column({ type: 'text' })
  answer_content: string;

  @Column({ length: 100, nullable: true })
  category: string;

  @Column({ length: 50, default: 'java' })
  programming_language: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 1 })
  confidence_score: number;

  @Column({ type: 'int', default: 0 })
  usage_count: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  success_rate: number;

  @Column({ type: 'int', default: 0 })
  feedback_positive: number;

  @Column({ type: 'int', default: 0 })
  feedback_negative: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Additional fields from ALTER
  @Column({ type: 'int', nullable: true })
  related_lesson_id: number;

  @Column({ type: 'int', nullable: true })
  related_exercise_id: number;

  @Column({ type: 'json', nullable: true })
  tags: any;

  @Column({ type: 'json', nullable: true })
  embedding_json: any;

  @Column({ length: 50, nullable: true })
  source_type: string;

  @Column({ type: 'int', nullable: true })
  source_id: number;

  @Column({ type: 'timestamp', nullable: true })
  last_synced_at: Date;

  @Column({ length: 100, nullable: true })
  sub_category: string;

  @Column({ type: 'enum', enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' })
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';

  @Column({ type: 'int', nullable: true })
  related_section_id: number;

  // Relations
  @ManyToOne(() => Lesson, lesson => lesson.knowledge_bases, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'related_lesson_id' })
  related_lesson: Lesson;

  @ManyToOne(() => Exercise, exercise => exercise.knowledge_bases, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'related_exercise_id' })
  related_exercise: Exercise;

  @ManyToOne(() => PathSection, section => section.knowledge_bases, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'related_section_id' })
  related_section: PathSection;
}