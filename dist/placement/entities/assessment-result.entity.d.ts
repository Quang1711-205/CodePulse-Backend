import { Assessment } from './assessment.entity';
export interface TopicBreakdownItem {
    score: number;
    total: number;
    correct: number;
}
export interface RoadmapUpdateItem {
    section_id: number;
    old_status: string;
    new_status: string;
    reason: string;
}
export declare class AssessmentResult {
    result_id: number;
    user_id: number;
    assessment_id: number;
    score: number;
    total_questions: number;
    correct_answers: number;
    time_spent_sec: number;
    passed: number;
    topic_breakdown: Record<string, TopicBreakdownItem> | null;
    roadmap_updates: RoadmapUpdateItem[] | null;
    ai_feedback: string | null;
    xp_earned: number;
    submitted_at: Date;
    assessment: Assessment;
}
