import { CourseSection } from '../../course_premium/entities/course-section.entity';
export type TriggerType = 'assessment' | 'weekly_challenge' | 'mini_quiz' | 'placement' | 'ai_suggest' | 'manual';
export declare class RoadmapUpdateLog {
    log_id: number;
    user_id: number;
    section_id: number;
    old_status: string;
    new_status: string;
    trigger_type: TriggerType;
    trigger_ref_id: number | null;
    score_at_change: number | null;
    reason_note: string | null;
    created_at: Date;
    section: CourseSection;
}
