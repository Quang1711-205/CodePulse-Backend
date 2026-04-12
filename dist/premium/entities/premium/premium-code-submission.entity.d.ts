import { PremiumExercise } from './premium-exercise.entity';
export declare class PremiumCodeSubmission {
    submission_id: number;
    user_id: number;
    exercise_id: number;
    submitted_code: string;
    language: string;
    submission_type: 'run' | 'submit';
    status: string;
    score: number;
    execution_time_ms: number | null;
    memory_used_mb: number | null;
    test_cases_passed: number;
    total_test_cases: number;
    test_results: object | null;
    ai_feedback: string | null;
    submitted_at: Date;
    exercise: PremiumExercise;
}
