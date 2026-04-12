export declare class GetLessonQueryDto {
    userId: number;
}
export declare class MarkViewedDto {
    user_id: number;
    time_spent_min?: number;
}
export declare class CompleteLessonDto {
    user_id: number;
    time_spent_min?: number;
}
export declare class MarkExerciseCompletedDto {
    user_id: number;
    exercise_id: number;
    submitted_code: string;
    language: string;
    pass_percentage: number;
    test_cases_passed: number;
    total_test_cases: number;
    execution_time_ms?: number;
    memory_used_mb?: number;
    ai_feedback?: {
        evaluation: string;
        strengths: string[];
        improvements: string[];
        code_quality_score: number;
    };
    time_spent_min?: number;
}
export declare class RunCodeDto {
    user_id: number;
    exercise_id: number;
    code: string;
    language: string;
    input?: string;
}
export declare class SubmitExerciseDto {
    user_id: number;
    exercise_id: number;
    submitted_code: string;
    language: string;
}
