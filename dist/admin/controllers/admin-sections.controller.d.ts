import { AdminSectionsService } from '../services/admin-sections.service';
export declare class AdminSectionsController {
    private readonly sectionsService;
    constructor(sectionsService: AdminSectionsService);
    createSection(body: {
        pathId: number;
        sectionName: string;
        description?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/path-sections.entity").PathSection;
    }>;
    getAllSections(pathId?: string, page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            section_id: number;
            section_name: string;
            description: string;
            display_order: number;
            is_active: boolean;
            path: {
                path_id: number;
                path_name: string;
            };
            lessons_count: number;
            created_at: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getSectionById(id: number): Promise<{
        success: boolean;
        data: {
            lessons: import("../../entities/lesson.entity").Lesson[];
            lessons_count: number;
            section_id: number;
            path_id: number;
            section_name: string;
            description: string;
            display_order: number;
            is_active: boolean;
            created_at: Date;
            path: import("../../entities/learning-path.entity").LearningPath;
            assessments: import("../../entities/comprehensive-assessments.entity").ComprehensiveAssessment[];
            user_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            challenges: import("../../entities/challenges.entity").Challenge[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
        };
    }>;
    getSectionsByCourse(courseId: number): Promise<{
        success: boolean;
        data: {
            lessons: import("../../entities/lesson.entity").Lesson[];
            lessons_count: number;
            section_id: number;
            path_id: number;
            section_name: string;
            description: string;
            display_order: number;
            is_active: boolean;
            created_at: Date;
            path: import("../../entities/learning-path.entity").LearningPath;
            assessments: import("../../entities/comprehensive-assessments.entity").ComprehensiveAssessment[];
            user_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            challenges: import("../../entities/challenges.entity").Challenge[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
        }[];
    }>;
    updateSection(id: number, body: {
        sectionName?: string;
        description?: string;
        displayOrder?: number;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/path-sections.entity").PathSection;
    }>;
    deleteSection(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    updateSectionOrder(id: number, order: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
