import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Maps to `course_enrollments` in learn_code_premium
 *
 * Quyền học — chỉ tồn tại sau khi thanh toán thành công.
 * 1 row duy nhất per (user_id, course_id).
 */
@Entity('course_enrollments')
@Index('uq_user_course', ['user_id', 'course_id'], { unique: true })
@Index('idx_status', ['status', 'user_id'])
export class PremiumCourseEnrollment {
  @PrimaryGeneratedColumn()
  enrollment_id: number;

  @Column()
  user_id: number;

  @Column()
  course_id: number;

  /** NULL = admin cấp tay / free */
  @Column({ type: 'int', nullable: true })
  order_id: number | null;

  @Column({
    type: 'enum',
    enum: ['paid', 'trial', 'admin_grant'],
    default: 'paid',
  })
  access_type: 'paid' | 'trial' | 'admin_grant';

  @Column({
    type: 'enum',
    enum: ['active', 'expired', 'suspended'],
    default: 'active',
  })
  status: 'active' | 'expired' | 'suspended';

  /** NULL = không hết hạn */
  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date | null;

  @CreateDateColumn()
  enrolled_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date | null;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_completed: number;
}