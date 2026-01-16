// src/entities/challenges.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { PathSection } from './path-sections.entity';
import { Lesson } from './lesson.entity';
import { Badge } from './badges.entity';
import { UserChallenge } from './user-challenges.entity';
import { ExerciseComment } from './exercise-comments.entity';
import { JoinColumn } from 'typeorm';

@Entity('challenges')
@Index(['challenge_type', 'is_active'])
export class Challenge {
  @PrimaryGeneratedColumn()
  challenge_id: number;

  @Column({ length: 200 })
  challenge_name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: ['daily', 'section', 'milestone', 'special'] })
  challenge_type: 'daily' | 'section' | 'milestone' | 'special';

  @Column({ type: 'enum', enum: ['easy', 'medium', 'hard'], nullable: true })
  difficulty: 'easy' | 'medium' | 'hard';

  @Column({ type: 'json', nullable: true })
  tags: any;

  @Column({ type: 'int', nullable: true })
  section_id: number;

  @Column({ type: 'int', nullable: true })
  lesson_id: number;

  @Column({ type: 'enum', enum: ['complete_exercises', 'complete_quiz', 'earn_xp', 'streak_days', 'submit_count', 'pass_assessment'] })
  requirement_type: 'complete_exercises' | 'complete_quiz' | 'earn_xp' | 'streak_days' | 'submit_count' | 'pass_assessment';

  @Column({ type: 'int' })
  requirement_value: number;

  @Column({ type: 'json', nullable: true })
  requirement_details: any;

  @Column({ type: 'int', nullable: true })
  estimated_minutes: number;

  @Column({ type: 'int', default: 0 })
  xp_reward: number;

  @Column({ type: 'int', default: 0 })
  hint_points_reward: number;

  @Column({ type: 'int', nullable: true })
  badge_id: number;

  @Column({ type: 'boolean', default: false })
  is_repeatable: boolean;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'date', nullable: true })
  valid_from: Date;

  @Column({ type: 'date', nullable: true })
  valid_to: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  Relations
  @ManyToOne(() => PathSection, section => section.challenges, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'section_id' })
  section: PathSection;

  @ManyToOne(() => Lesson, lesson => lesson.challenges, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;

  @ManyToOne(() => Badge, badge => badge.challenges, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'badge_id' })
  badge: Badge;

  @OneToMany(() => UserChallenge, user_challenge => user_challenge.challenge)
  user_challenges: UserChallenge[];

  @OneToMany(() => ExerciseComment, comment => comment.challenge)
  comments: ExerciseComment[];
}