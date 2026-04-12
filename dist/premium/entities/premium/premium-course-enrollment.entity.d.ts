export declare class PremiumCourseEnrollment {
    enrollment_id: number;
    user_id: number;
    course_id: number;
    order_id: number | null;
    access_type: 'paid' | 'trial' | 'admin_grant';
    status: 'active' | 'expired' | 'suspended';
    expires_at: Date | null;
    enrolled_at: Date;
    completed_at: Date | null;
    is_completed: number;
}
