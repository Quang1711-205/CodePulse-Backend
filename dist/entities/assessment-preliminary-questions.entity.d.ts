import { AssessmentAttempt } from './assessment-attempts.entity';
export declare class AssessmentPreliminaryQuestion {
    prelim_question_id: number;
    attempt_id: number;
    question_number: number;
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_answer: 'A' | 'B' | 'C' | 'D';
    user_answer: 'A' | 'B' | 'C' | 'D';
    is_correct: boolean;
    points: number;
    attempt: AssessmentAttempt;
}
