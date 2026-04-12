export declare class PremiumUserRoadmap {
    roadmap_id: number;
    user_id: number;
    course_id: number;
    section_id: number;
    initial_status: 'focus' | 'normal' | 'skip';
    current_status: 'focus' | 'normal' | 'skip' | 'weak' | 'needs_review' | 'strong';
    priority_order: number;
    estimated_hours: number | null;
    mastery_score: number | null;
    last_score: number | null;
    attempt_count: number;
    score_history: object | null;
    last_updated_reason: 'quiz_onboarding' | 'assessment' | 'weekly_challenge' | 'manual' | 'ai_suggest' | null;
    is_locked: number;
    created_at: Date;
    updated_at: Date;
}
