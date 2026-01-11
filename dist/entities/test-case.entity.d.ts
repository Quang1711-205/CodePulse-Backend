import { Exercise } from './exercise.entity';
import { SubmissionTestResult } from './submission-test-results.entity';
export declare class TestCase {
    test_case_id: number;
    exercise_id: number;
    input_data: string;
    expected_output: string;
    is_sample: boolean;
    is_hidden: boolean;
    display_order: number;
    points: number;
    time_limit_ms: number;
    memory_limit_mb: number;
    created_at: Date;
    exercise: Exercise;
    submission_results: SubmissionTestResult[];
}
