export declare class CompletionResultDto {
    success: boolean;
    message: string;
    exercise_completed: boolean;
    xp_earned: number;
    total_xp: number;
    performance_grade: string;
    ai_feedback: {
        evaluation: string;
        strengths: string[];
        improvements: string[];
        suggestions: string[];
        code_quality_score: number;
    };
    lesson_progress: {
        completed_exercises: number;
        total_exercises: number;
        lesson_completed: boolean;
        completion_percentage?: number;
    };
}
