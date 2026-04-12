import { Repository } from 'typeorm';
import { Lesson } from 'src/entities/lesson.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Exercise } from 'src/entities/exercise.entity';
export declare class AdminLessonsService {
    private lessonRepo;
    private sectionRepo;
    private exerciseRepo;
    constructor(lessonRepo: Repository<Lesson>, sectionRepo: Repository<PathSection>, exerciseRepo: Repository<Exercise>);
    createLesson(dto: {
        sectionId: number;
        lessonTitle: string;
        lessonContent: string;
        estimatedMinutes?: number;
        xpReward?: number;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: Lesson;
    }>;
    getAllLessons(sectionId?: number, page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            lesson_id: number;
            lesson_title: string;
            lesson_content: string;
            estimated_minutes: number;
            xp_reward: number;
            display_order: number;
            is_active: boolean;
            section: {
                section_id: number;
                section_name: string;
                path_name: string;
            };
            exercises_count: number;
            created_at: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getLessonById(lessonId: number): Promise<{
        success: boolean;
        data: {
            exercises: Exercise[];
            exercises_count: number;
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
            review_quizzes: import("../../entities/lesson-review-quizzes.entity").LessonReviewQuiz[];
            user_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
            challenges: import("../../entities/challenges.entity").Challenge[];
        };
    }>;
    updateLesson(lessonId: number, dto: {
        lessonTitle?: string;
        lessonContent?: string;
        estimatedMinutes?: number;
        xpReward?: number;
        displayOrder?: number;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: Lesson;
    }>;
    deleteLesson(lessonId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLessonOrder(lessonId: number, newOrder: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getLessonsBySection(sectionId: number): Promise<{
        success: boolean;
        data: {
            exercises: Exercise[];
            exercises_count: number;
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
            review_quizzes: import("../../entities/lesson-review-quizzes.entity").LessonReviewQuiz[];
            user_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
            challenges: import("../../entities/challenges.entity").Challenge[];
        }[];
    }>;
    searchLessons(keyword: string, limit?: number): Promise<{
        success: boolean;
        data: {
            lesson_id: number;
            lesson_title: string;
            section_name: string;
            estimated_minutes: number;
            xp_reward: number;
        }[];
    }>;
}
