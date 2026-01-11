export declare class MarkExerciseCompletedDto {
    exercise_id: number;
    submitted_code: string;
    pass_percentage: number;
    test_cases_passed: number;
    total_test_cases: number;
    execution_time_ms?: number;
    memory_used_mb?: number;
    language?: string;
}
