import { Repository } from 'typeorm';
import { PathSection } from 'src/entities/path-sections.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Lesson } from 'src/entities/lesson.entity';
export declare class AdminSectionsService {
    private sectionRepo;
    private pathRepo;
    private lessonRepo;
    constructor(sectionRepo: Repository<PathSection>, pathRepo: Repository<LearningPath>, lessonRepo: Repository<Lesson>);
    createSection(dto: {
        pathId: number;
        sectionName: string;
        description?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: PathSection;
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
    getSectionById(sectionId: number): Promise<{
        success: boolean;
        data: {
            lessons: Lesson[];
            lessons_count: number;
            section_id: number;
            path_id: number;
            section_name: string;
            description: string;
            display_order: number;
            is_active: boolean;
            created_at: Date;
            path: LearningPath;
            assessments: import("../../entities/comprehensive-assessments.entity").ComprehensiveAssessment[];
            user_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            challenges: import("../../entities/challenges.entity").Challenge[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
        };
    }>;
    updateSection(sectionId: number, dto: {
        sectionName?: string;
        description?: string;
        displayOrder?: number;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: PathSection;
    }>;
    deleteSection(sectionId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    updateSectionOrder(sectionId: number, newOrder: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getSectionsByCourse(pathId: number): Promise<{
        success: boolean;
        data: {
            lessons: Lesson[];
            lessons_count: number;
            section_id: number;
            path_id: number;
            section_name: string;
            description: string;
            display_order: number;
            is_active: boolean;
            created_at: Date;
            path: LearningPath;
            assessments: import("../../entities/comprehensive-assessments.entity").ComprehensiveAssessment[];
            user_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            challenges: import("../../entities/challenges.entity").Challenge[];
            knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
        }[];
    }>;
}
