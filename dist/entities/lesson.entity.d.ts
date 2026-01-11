import { PathSection } from './path-sections.entity';
import { Exercise } from './exercise.entity';
import { LessonReviewQuiz } from './lesson-review-quizzes.entity';
import { UserLessonProgress } from './user-lesson-progress.entity';
import { ChatHistory } from './chat-history.entity';
import { ChatbotKnowledgeBase } from './chatbot-knowledge-base.entity';
import { Challenge } from './challenges.entity';
export declare class Lesson {
    lesson_id: number;
    section_id: number;
    lesson_title: string;
    lesson_content: string;
    estimated_minutes: number;
    display_order: number;
    xp_reward: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
    section: PathSection;
    exercises: Exercise[];
    review_quizzes: LessonReviewQuiz[];
    user_progresses: UserLessonProgress[];
    chat_histories: ChatHistory[];
    knowledge_bases: ChatbotKnowledgeBase[];
    challenges: Challenge[];
}
