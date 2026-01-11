// src/entities/xp-transactions.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { JoinColumn } from 'typeorm';

@Entity('xp_transactions')
@Index(['user', 'created_at'])
export class XpTransaction {
  @PrimaryGeneratedColumn()
  transaction_id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  xp_amount: number;

  @Column({ type: 'enum', enum: ['exercise', 'quiz', 'challenge', 'assessment', 'bonus', 'penalty'] })
  transaction_type: 'exercise' | 'quiz' | 'challenge' | 'assessment' | 'bonus' | 'penalty';

  @Column({ type: 'int', nullable: true })
  reference_id: number;

  @Column({ length: 50, nullable: true })
  reference_type: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => User, user => user.xp_transactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) 
  user: User;
}