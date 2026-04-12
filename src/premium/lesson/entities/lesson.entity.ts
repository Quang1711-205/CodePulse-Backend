import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
 
@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn()
  lesson_id: number;
 
  @Column() section_id: number;
  @Column() lesson_title: string;
  @Column() slug: string;
  @Column({ type: 'longtext' }) content: string;
  @Column({ default: 20 }) estimated_minutes: number;
  @Column({ default: 10 }) xp_reward: number;
  @Column({ default: 0 }) display_order: number;
  @Column({ default: 1 }) is_active: number;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) created_at: Date;
}