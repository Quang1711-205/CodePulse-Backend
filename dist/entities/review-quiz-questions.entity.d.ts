import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { ReviewQuizOption } from './review-quiz-options.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';
export declare class ReviewQuizQuestion {
    question_id: number;
    review_quiz_id: number;
    question_text: string;
    code_snippet: string;
    points: number;
    display_order: number;
    explanation: string;
    quiz: LessonReviewQuiz;
    options: ReviewQuizOption[];
    answers: ReviewQuizAnswer[];
}
