export declare class CodeSubmission {
    submission_id: number;
    user_id: number;
    exercise_id: number;
    submitted_code: string;
    language: string;
    submission_type: string;
    status: string;
    score: number;
    execution_time_ms: number;
    memory_used_mb: number;
    test_cases_passed: number;
    total_test_cases: number;
    test_results: any;
    ai_feedback: string;
    submitted_at: Date;
}
