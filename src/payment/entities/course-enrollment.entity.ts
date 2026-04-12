import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { PaymentOrder } from './payment-order.entity';
import { Course }        from '../../course_premium/entities/course.entity';

export type AccessType    = 'paid' | 'trial' | 'admin_grant';
export type EnrollStatus  = 'active' | 'expired' | 'suspended';

@Entity({ name: 'course_enrollments' })
export class CourseEnrollment {
  @PrimaryGeneratedColumn()
  enrollment_id: number;

  @Column()
  user_id: number;             // cross-DB ref → learn_code.users

  @Column()
  course_id: number;

  @Column({ nullable: true })
  order_id: number;

  @Column({
    type: 'enum',
    enum: ['paid', 'trial', 'admin_grant'],
    default: 'paid',
  })
  access_type: AccessType;

  @Column({
    type: 'enum',
    enum: ['active', 'expired', 'suspended'],
    default: 'active',
  })
  status: EnrollStatus;

  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date;

  @CreateDateColumn()
  enrolled_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  @Column({ default: 0 })
  is_completed: number;

  // Relations
  @ManyToOne(() => PaymentOrder, { nullable: true })
  @JoinColumn({ name: 'order_id' })
  order: PaymentOrder;

  @ManyToOne(() => Course)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}