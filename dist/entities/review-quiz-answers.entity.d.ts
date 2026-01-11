import { ReviewQuizAttempt } from './review-quiz-attempts.entity';
import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizOption } from './review-quiz-options.entity';
export declare class ReviewQuizAnswer {
    answer_id: number;
    attempt_id: number;
    question_id: number;
    selected_option_id: number;
    is_correct: boolean;
    points_earned: number;
    answered_at: Date;
    attempt: ReviewQuizAttempt;
    question: ReviewQuizQuestion;
    selected_option: ReviewQuizOption;
}
