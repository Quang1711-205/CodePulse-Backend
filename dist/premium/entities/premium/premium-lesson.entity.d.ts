import { PremiumCourseSection } from './premium-course-section.entity';
export declare class PremiumLesson {
    lesson_id: number;
    section_id: number;
    lesson_title: string;
    slug: string;
    content: string;
    estimated_minutes: number;
    xp_reward: number;
    display_order: number;
    is_active: number;
    created_at: Date;
    updated_at: Date;
    section: PremiumCourseSection;
}
