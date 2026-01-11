import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { SubmissionTestResult } from './submission-test-results.entity';
export declare class ExerciseSubmission {
    submission_id: number;
    user_id: number;
    exercise_id: number;
    submitted_code: string;
    language: string;
    status: 'pending' | 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error';
    score: number;
    performance_grade: string;
    execution_time_ms: number;
    memory_used_mb: number;
    test_cases_passed: number;
    total_test_cases: number;
    ai_feedback: string;
    submitted_at: Date;
    user: User;
    exercise: Exercise;
    test_results: SubmissionTestResult[];
}
