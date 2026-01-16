import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('ai_token_usage')
export class AiTokenUsage {
  @PrimaryGeneratedColumn()
  usage_id: number;

  @Column()
  user_id: number;

  @Column({ type: 'date' })
  usage_date: Date;

  @Column({ default: 0 })
  total_input_tokens: number;

  @Column({ default: 0 })
  total_output_tokens: number;

  @Column({ default: 0 })
  total_tokens: number;

  @Column({ default: 0 })
  total_requests: number;

  @Column({ default: 0 })
  cached_requests: number;

  @Column({ default: 0 })
  error_requests: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, default: 0 })
  estimated_daily_cost: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
