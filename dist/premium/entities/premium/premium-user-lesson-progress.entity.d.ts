export declare class PremiumUserLessonProgress {
    lp_id: number;
    user_id: number;
    lesson_id: number;
    theory_viewed: number;
    quiz_completed: number;
    is_completed: number;
    time_spent_min: number;
    started_at: Date;
    completed_at: Date | null;
    last_accessed: Date;
}
