import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('exercises')
export class Exercise {
  @PrimaryGeneratedColumn()
  exercise_id: number;
 
  @Column({ nullable: true }) lesson_id: number;
  @Column({ nullable: true }) section_id: number;
  @Column() course_id: number;
  @Column() title: string;
  @Column({ type: 'longtext' }) description: string;
  @Column({ nullable: true, type: 'text' }) input_format: string;
  @Column({ nullable: true, type: 'text' }) output_format: string;
  @Column({ nullable: true, type: 'text' }) sample_input: string;
  @Column({ nullable: true, type: 'text' }) sample_output: string;
  @Column({ type: 'enum', enum: ['easy','medium','hard'], default: 'easy' }) difficulty: string;
  @Column({ type: 'enum', enum: ['lesson_exercise','free_practice','challenge','assessment'], default: 'lesson_exercise' }) exercise_type: string;
  @Column() language_code: string;
  @Column({ nullable: true, type: 'text' }) initial_code: string;
  @Column({ default: 2 }) time_limit_sec: number;
  @Column({ default: 256 }) memory_limit_mb: number;
  @Column({ default: 10 }) xp_reward: number;
  @Column({ default: 100 }) max_score: number;
  @Column({ nullable: true }) topic_tag: string;
  @Column({ default: 0 }) display_order: number;
  @Column({ default: 1 }) is_active: number;
}