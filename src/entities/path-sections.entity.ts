// src/entities/path-sections.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { LearningPath } from './learning-path.entity';
import { Lesson } from './lesson.entity';
import { ComprehensiveAssessment } from './comprehensive-assessments.entity';
import { UserSectionProgress } from './user-section-progress.entity';
import { Challenge } from './challenges.entity';
import { ChatbotKnowledgeBase } from './chatbot-knowledge-base.entity';
import { JoinColumn } from 'typeorm';

@Entity('path_sections')
@Index(['path', 'display_order'])
export class PathSection {
  @PrimaryGeneratedColumn()
  section_id: number;

  @Column({ type: 'int' })
  path_id: number;

  @Column({ length: 100 })
  section_name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => LearningPath, path => path.sections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'path_id' })
  path: LearningPath;

  @OneToMany(() => Lesson, lesson => lesson.section)
  lessons: Lesson[];

  @OneToMany(() => ComprehensiveAssessment, assessment => assessment.section)
  assessments: ComprehensiveAssessment[];

  @OneToMany(() => UserSectionProgress, progress => progress.section)
  user_progresses: UserSectionProgress[];

  @OneToMany(() => Challenge, challenge => challenge.section)
  challenges: Challenge[];

  @OneToMany(() => ChatbotKnowledgeBase, kb => kb.related_section)
  knowledge_bases: ChatbotKnowledgeBase[];
}