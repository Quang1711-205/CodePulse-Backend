import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('ai_chat_history')
export class AiChatHistory {
  @PrimaryGeneratedColumn()
  chat_id: number;

  @Column()
  user_id: number;

  @Column({ length: 100 })
  session_id: string;

  @Column('text')
  user_question: string;

  @Column({ length: 50, nullable: true })
  question_language: string;

  @Column({
    type: 'enum',
    enum: ['concise', 'deep'],
    default: 'concise'
  })
  mode: 'concise' | 'deep';

  @Column('text')
  ai_response: string;

  @Column({
    type: 'enum',
    enum: ['excellent', 'good', 'fair', 'limited', 'cached', 'error', 'out_of_scope']
  })
  context_quality: string;

  @Column({ default: false })
  from_cache: boolean;

  // ✅ Token tracking
  @Column({ default: 0 })
  input_tokens: number;

  @Column({ default: 0 })
  output_tokens: number;

  @Column({ default: 0 })
  total_tokens: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, default: 0 })
  estimated_cost: number;

  // Context tracking
  @Column({ default: false })
  had_image: boolean;

  @Column({ default: false })
  had_file: boolean;

  @Column({ default: 0 })
  knowledge_sources_count: number;

  @Column({ default: 0 })
  file_sources_count: number;

  // Performance
  @Column({ nullable: true })
  processing_time_ms: number;

  @Column({ nullable: true })
  fastapi_response_time_ms: number;

  // Metadata
  @Column({ type: 'json', nullable: true })
  request_metadata: any;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}