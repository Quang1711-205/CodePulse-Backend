import { Lesson } from './lesson.entity';
import { ReviewQuizQuestion } from './review-quiz-questions.entity';
import { ReviewQuizAttempt } from './review-quiz-attempts.entity';
export declare class LessonReviewQuiz {
    review_quiz_id: number;
    lesson_id: number;
    quiz_title: string;
    description: string;
    time_limit_minutes: number;
    passing_score: number;
    xp_reward: number;
    is_active: boolean;
    created_at: Date;
    lesson: Lesson;
    questions: ReviewQuizQuestion[];
    attempts: ReviewQuizAttempt[];
}
