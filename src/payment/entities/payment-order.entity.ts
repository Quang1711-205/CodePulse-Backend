import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { PaymentOrderItem } from './payment-order-item.entity';

export type OrderStatus = 'pending' | 'success' | 'failed' | 'cancelled' | 'refunded';

@Entity({ name: 'payment_orders' })
export class PaymentOrder {
  @PrimaryGeneratedColumn()
  order_id: number;

  @Column()
  user_id: number;             // FK → learn_code.users.user_id (cross-DB, no FK constraint)

  @Column({ length: 100, unique: true })
  momo_order_id: string;

  @Column({ type: 'decimal', precision: 12, scale: 0 })
  total_amount: number;

  @Column({
    type: 'enum',
    enum: ['pending', 'success', 'failed', 'cancelled', 'refunded'],
    default: 'pending',
  })
  status: OrderStatus;

  @Column({ nullable: true })
  result_code: number;

  @Column({ type: 'bigint', nullable: true })
  momo_trans_id: number;

  @Column({ length: 255, nullable: true })
  momo_message: string;

  @Column({ type: 'text', nullable: true })
  extra_data: string;

  @Column({ type: 'timestamp', nullable: true })
  paid_at: Date;

  @Column({ length: 255, nullable: true })
  note: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => PaymentOrderItem, (item) => item.order, { cascade: true, eager: true })
  items: PaymentOrderItem[];
}