import { User } from './user.entity';
import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { ReviewQuizAnswer } from './review-quiz-answers.entity';
export declare class ReviewQuizAttempt {
    attempt_id: number;
    user_id: number;
    review_quiz_id: number;
    score: number;
    total_points: number;
    percentage: number;
    status: 'excellent' | 'good' | 'passed' | 'failed';
    time_spent_seconds: number;
    started_at: Date;
    completed_at: Date;
    user: User;
    quiz: LessonReviewQuiz;
    answers: ReviewQuizAnswer[];
}
