import { Course } from '../../course_premium/entities/course.entity';
import { CourseSection } from '../../course_premium/entities/course-section.entity';
export type AssessmentType = 'placement' | 'section_test' | 'weekly' | 'challenge_weekly' | 'mini_quiz';
export declare class Assessment {
    assessment_id: number;
    course_id: number;
    section_id: number | null;
    title: string;
    assessment_type: AssessmentType;
    time_limit_min: number;
    passing_score: number;
    xp_reward: number;
    is_active: number;
    created_at: Date;
    course: Course;
    section: CourseSection;
}
