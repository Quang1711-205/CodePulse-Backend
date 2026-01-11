import { ExerciseSubmission } from './exercise-submissions.entity';
import { TestCase } from './test-case.entity';
export declare class SubmissionTestResult {
    result_id: number;
    submission_id: number;
    test_case_id: number;
    status: 'passed' | 'failed' | 'error' | 'timeout';
    actual_output: string;
    execution_time_ms: number;
    error_message: string;
    submission: ExerciseSubmission;
    test_case: TestCase;
}
