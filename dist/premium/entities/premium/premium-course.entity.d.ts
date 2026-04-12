export declare class PremiumCourse {
    course_id: number;
    language_code: string;
    course_name: string;
    slug: string;
    short_desc: string | null;
    full_desc: string | null;
    thumbnail_url: string | null;
    price: number;
    original_price: number | null;
    is_paid: number;
    difficulty_level: 'beginner' | 'intermediate' | 'advanced';
    estimated_hours: number | null;
    total_sections: number;
    total_lessons: number;
    total_exercises: number;
    is_active: number;
    display_order: number;
    created_at: Date;
    updated_at: Date;
}
