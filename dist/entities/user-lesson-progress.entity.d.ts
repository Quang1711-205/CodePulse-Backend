import { User } from './user.entity';
import { Lesson } from './lesson.entity';
export declare class UserLessonProgress {
    lesson_progress_id: number;
    user_id: number;
    lesson_id: number;
    started_at: Date;
    completed_exercises: number;
    total_exercises: number;
    completion_percentage: number;
    quiz_completed: boolean;
    theory_viewed: boolean;
    is_completed: boolean;
    completed_at: Date;
    last_accessed_at: Date;
    user: User;
    lesson: Lesson;
}
