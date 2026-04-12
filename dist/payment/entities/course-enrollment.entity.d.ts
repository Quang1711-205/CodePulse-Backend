import { PaymentOrder } from './payment-order.entity';
import { Course } from '../../course_premium/entities/course.entity';
export type AccessType = 'paid' | 'trial' | 'admin_grant';
export type EnrollStatus = 'active' | 'expired' | 'suspended';
export declare class CourseEnrollment {
    enrollment_id: number;
    user_id: number;
    course_id: number;
    order_id: number;
    access_type: AccessType;
    status: EnrollStatus;
    expires_at: Date;
    enrolled_at: Date;
    completed_at: Date;
    is_completed: number;
    order: PaymentOrder;
    course: Course;
}
