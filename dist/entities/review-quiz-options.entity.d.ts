import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';
export declare class ReviewQuizOption {
    option_id: number;
    question_id: number;
    option_text: string;
    is_correct: boolean;
    display_order: number;
    question: ReviewQuizQuestion;
    answers: ReviewQuizAnswer[];
}
