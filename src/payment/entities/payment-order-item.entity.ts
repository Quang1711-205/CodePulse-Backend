import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { PaymentOrder } from './payment-order.entity';
import { Course }        from '../../course_premium/entities/course.entity';

@Entity({ name: 'payment_order_items' })
export class PaymentOrderItem {
  @PrimaryGeneratedColumn()
  item_id: number;

  @Column()
  order_id: number;

  @Column()
  course_id: number;

  @Column({ length: 150 })
  course_name: string;          // Snapshot tên lúc mua

  @Column({ type: 'decimal', precision: 12, scale: 0 })
  unit_price: number;

  @Column({ type: 'decimal', precision: 12, scale: 0 })
  final_price: number;

  @Column({ type: 'tinyint', default: 0 })
  discount_pct: number;

  // Relations
  @ManyToOne(() => PaymentOrder, (order) => order.items)
  @JoinColumn({ name: 'order_id' })
  order: PaymentOrder;

  @ManyToOne(() => Course, (course) => course.order_items)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}