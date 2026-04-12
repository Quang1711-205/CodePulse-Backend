import { PaymentOrderItem } from '../../payment/entities/payment-order-item.entity';
import { CourseSection } from './course-section.entity';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export declare class Course {
    course_id: number;
    language_code: string;
    course_name: string;
    slug: string;
    short_desc: string;
    full_desc: string;
    thumbnail_url: string;
    price: number;
    original_price: number;
    is_paid: number;
    difficulty_level: DifficultyLevel;
    estimated_hours: number;
    total_sections: number;
    total_lessons: number;
    total_exercises: number;
    is_active: number;
    display_order: number;
    created_at: Date;
    updated_at: Date;
    order_items: PaymentOrderItem[];
    sections: CourseSection[];
}
