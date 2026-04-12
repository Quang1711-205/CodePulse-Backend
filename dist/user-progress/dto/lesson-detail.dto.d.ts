export declare class ExerciseProgressDto {
    exercise_id: number;
    exercise_title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    display_order: number;
    xp_reward: number;
    max_score: number;
    is_completed: boolean;
    best_score: number;
    total_attempts: number;
    status?: 'not_started' | 'in_progress' | 'completed';
    best_submission?: {
        submission_id: number;
        submitted_code: string;
        language: string;
        status: string;
        score: number;
        performance_grade: string | null;
        execution_time_ms: number | null;
        memory_used_mb: number | null;
        test_cases_passed: number;
        total_test_cases: number;
        ai_feedback: string | null;
        submitted_at: Date;
    } | null;
}
export declare class LessonDetailProgressDto {
    lesson_id: number;
    lesson_title: string;
    lesson_content: string;
    estimated_minutes: number;
    section_id: number;
    section_name: string;
    path_id: number;
    path_name: string;
    theory_viewed: boolean;
    quiz_completed: boolean;
    is_completed: boolean;
    completion_percentage: number;
    completed_exercises: number;
    total_exercises: number;
    exercises: ExerciseProgressDto[];
    next_lesson?: {
        lesson_id: number;
        lesson_title: string;
    };
    previous_lesson?: {
        lesson_id: number;
        lesson_title: string;
    };
}
