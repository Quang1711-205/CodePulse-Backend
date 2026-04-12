import { AdminLessonsService } from '../services/admin-lessons.service';
export declare class AdminLessonsController {
    private readonly lessonsService;
    constructor(lessonsService: AdminLessonsService);
    createLesson(body: {
        sectionId: number;
        lessonTitle: string;
        lessonContent: string;
        estimatedMinutes?: number;
        xpReward?: number;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/lesson.entity").Lesson;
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
    getLessonById(id: number): Promise<{
        success: boolean;
        data: {
            exercises: import("../../entities/exercise.entity").Exercise[];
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
            section: import("../../entities/path-sections.entity").PathSection;
            review_quizzes: import("../../entities/lesson-review-quizzes.entity").LessonReviewQuiz[];
            user_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
            challenges: import("../../entities/challenges.entity").Challenge[];
        };
    }>;
    getLessonsBySection(sectionId: number): Promise<{
        success: boolean;
        data: {
            exercises: import("../../entities/exercise.entity").Exercise[];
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
            section: import("../../entities/path-sections.entity").PathSection;
            review_quizzes: import("../../entities/lesson-review-quizzes.entity").LessonReviewQuiz[];
            user_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
            challenges: import("../../entities/challenges.entity").Challenge[];
        }[];
    }>;
    searchLessons(keyword: string, limit: number): Promise<{
        success: boolean;
        data: {
            lesson_id: number;
            lesson_title: string;
            section_name: string;
            estimated_minutes: number;
            xp_reward: number;
        }[];
    }>;
    updateLesson(id: number, body: {
        lessonTitle?: string;
        lessonContent?: string;
        estimatedMinutes?: number;
        xpReward?: number;
        displayOrder?: number;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/lesson.entity").Lesson;
    }>;
    deleteLesson(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLessonOrder(id: number, order: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
