import { Course } from './course.entity';
export declare class CourseSection {
    section_id: number;
    course_id: number;
    section_name: string;
    slug: string;
    description: string | null;
    topic_tag: string;
    display_order: number;
    estimated_hours: number | null;
    is_active: number;
    created_at: Date;
    course: Course;
}
