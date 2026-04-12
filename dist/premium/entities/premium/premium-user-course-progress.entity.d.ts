export declare class PremiumUserCourseProgress {
    progress_id: number;
    user_id: number;
    course_id: number;
    completion_pct: number;
    total_xp_earned: number;
    lessons_completed: number;
    exercises_completed: number;
    total_time_minutes: number;
    current_section_id: number | null;
    current_lesson_id: number | null;
    completed_at: Date | null;
    is_completed: number;
    started_at: Date;
    last_accessed: Date;
}
