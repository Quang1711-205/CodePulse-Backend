import { Course } from '../../course_premium/entities/course.entity';
import { CourseSection } from 'src/course_premium/entities/course-section.entity';
export type RoadmapInitialStatus = 'focus' | 'normal' | 'skip';
export type RoadmapCurrentStatus = 'focus' | 'normal' | 'skip' | 'weak' | 'needs_review' | 'strong';
export type RoadmapUpdateReason = 'quiz_onboarding' | 'assessment' | 'weekly_challenge' | 'manual' | 'ai_suggest';
export declare class UserRoadmap {
    roadmap_id: number;
    user_id: number;
    course_id: number;
    section_id: number;
    initial_status: RoadmapInitialStatus;
    current_status: RoadmapCurrentStatus;
    priority_order: number;
    estimated_hours: number | null;
    mastery_score: number | null;
    last_score: number | null;
    attempt_count: number;
    score_history: Array<{
        date: string;
        score: number;
        total: number;
        source: 'assessment' | 'quiz' | 'challenge';
    }> | null;
    last_updated_reason: RoadmapUpdateReason;
    is_locked: number;
    created_at: Date;
    updated_at: Date;
    course: Course;
    section: CourseSection;
}
