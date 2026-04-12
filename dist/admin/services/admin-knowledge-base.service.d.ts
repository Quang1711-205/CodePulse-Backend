import { Repository } from 'typeorm';
import { Lesson } from 'src/entities/lesson.entity';
import { CommonMistake } from 'src/entities/common-mistakes.entity';
export declare class AdminKnowledgeBaseService {
    private lessonRepo;
    private mistakeRepo;
    private readonly FASTAPI_URL;
    constructor(lessonRepo: Repository<Lesson>, mistakeRepo: Repository<CommonMistake>);
    getAllKnowledge(page?: number, limit?: number, filters?: {
        category?: string;
        language?: string;
        difficulty?: string;
        sourceType?: string;
        isActive?: boolean;
        search?: string;
    }): Promise<{
        success: boolean;
        data: any;
        pagination: {
            page: any;
            limit: number;
            total: any;
            totalPages: any;
        };
    }>;
    getKnowledgeById(id: number): Promise<{
        success: boolean;
        data: {
            kb_id: any;
            question_keywords: any;
            answer_preview: any;
            answer_content: any;
            category: any;
            programming_language: any;
            difficulty_level: any;
            source_type: any;
            content_type: any;
            tags: any;
            usage_count: any;
            confidence_score: any;
            is_active: boolean;
            created_at: any;
            updated_at: any;
            feedback_positive: number;
            feedback_negative: number;
            success_rate: any;
        };
    }>;
    createKnowledge(dto: {
        questionKeywords: string;
        answerContent: string;
        category?: string;
        programmingLanguage?: string;
        tags?: string[];
        sourceType?: string;
        difficultyLevel?: string;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            kb_id: any;
            question_keywords: any;
            answer_preview: any;
            answer_content: any;
            category: any;
            programming_language: any;
            difficulty_level: any;
            source_type: any;
            content_type: any;
            tags: any;
            usage_count: any;
            confidence_score: any;
            is_active: boolean;
            created_at: any;
            updated_at: any;
            feedback_positive: number;
            feedback_negative: number;
            success_rate: any;
        };
    }>;
    updateKnowledge(id: number, dto: {
        questionKeywords?: string;
        answerContent?: string;
        category?: string;
        programmingLanguage?: string;
        tags?: string[];
        sourceType?: string;
        difficultyLevel?: string;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            kb_id: any;
            question_keywords: any;
            answer_preview: any;
            answer_content: any;
            category: any;
            programming_language: any;
            difficulty_level: any;
            source_type: any;
            content_type: any;
            tags: any;
            usage_count: any;
            confidence_score: any;
            is_active: boolean;
            created_at: any;
            updated_at: any;
            feedback_positive: number;
            feedback_negative: number;
            success_rate: any;
        };
    }>;
    deleteKnowledge(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getKnowledgeStats(): Promise<{
        success: boolean;
        data: {
            total: any;
            active: any;
            totalUsage: number;
            bySourceType: Record<string, number>;
            byLanguage: any;
            byDifficulty: any;
        };
    }>;
    getTopKnowledge(limit?: number): Promise<{
        success: boolean;
        data: any;
    }>;
    testKnowledge(id: number, testQuestion: string): Promise<{
        success: boolean;
        data: {
            answer: string;
            results: any;
            relevanceScore: any;
        };
        message?: undefined;
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        data?: undefined;
    }>;
    rateKnowledge(id: number, isPositive: boolean): Promise<{
        success: boolean;
        message: string;
        data: {
            feedback_positive: number;
            feedback_negative: number;
        };
    }>;
    syncFromLessons(): Promise<{
        success: boolean;
        message: string;
        data: {
            created: number;
            updated: number;
        };
    }>;
    syncFromExercises(): Promise<{
        success: boolean;
        message: string;
        data: {
            created: number;
            updated: number;
        };
    }>;
    private arrayToObject;
}
