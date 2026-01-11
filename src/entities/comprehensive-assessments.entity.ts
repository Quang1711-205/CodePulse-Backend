// src/entities/comprehensive-assessments.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { PathSection } from './path-sections.entity';
import { AssessmentAttempt } from './assessment-attempts.entity';

@Entity('comprehensive_assessments')
@Index(['section', 'assessment_type'])
export class ComprehensiveAssessment {
  @PrimaryGeneratedColumn()
  assessment_id: number;

  @Column({ type: 'int' })
  section_id: number;

  @Column({ type: 'enum', enum: ['preliminary', 'advanced'] })
  assessment_type: 'preliminary' | 'advanced';

  @Column({ length: 200 })
  assessment_title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', nullable: true })
  time_limit_minutes: number;

  @Column({ type: 'int', default: 70 })
  passing_score: number;

  @Column({ type: 'int', default: 50 })
  xp_reward: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => PathSection, section => section.assessments, { onDelete: 'CASCADE' })
  section: PathSection;

  @OneToMany(() => AssessmentAttempt, attempt => attempt.assessment)
  attempts: AssessmentAttempt[];
}