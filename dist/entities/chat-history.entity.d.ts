import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { Lesson } from './lesson.entity';
export declare class ChatHistory {
    chat_id: number;
    user_id: number;
    message_type: 'user' | 'bot';
    message_content: string;
    is_from_db: boolean;
    ai_model: string;
    is_helpful: boolean;
    feedback_comment: string;
    exercise_id: number;
    lesson_id: number;
    created_at: Date;
    user: User;
    exercise: Exercise;
    lesson: Lesson;
}
