import { AssessmentAttempt } from './assessment-attempts.entity';
export declare class AssessmentAdvancedExercise {
    adv_exercise_id: number;
    attempt_id: number;
    exercise_number: number;
    problem_title: string;
    problem_description: string;
    input_format: string;
    output_format: string;
    sample_input: string;
    sample_output: string;
    user_submitted_code: string;
    ai_evaluation: string;
    points_earned: number;
    max_points: number;
    attempt: AssessmentAttempt;
}
