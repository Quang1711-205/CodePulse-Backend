import { Repository } from 'typeorm';
import { AskAIDto } from './dto/ask-ai.dto';
import { AiTokenUsage } from 'src/entities/ai-token-usage.entity';
import { AiChatHistory } from 'src/entities/ai-chat-history.entity';
export declare class AiChatService {
    private chatHistoryRepo;
    private tokenUsageRepo;
    private readonly logger;
    private readonly FASTAPI_URL;
    constructor(chatHistoryRepo: Repository<AiChatHistory>, tokenUsageRepo: Repository<AiTokenUsage>);
    askAI(dto: AskAIDto, userId: number, files?: Express.Multer.File[]): Promise<{
        success: boolean;
        chat_id: number;
        session_id: string;
        answer: any;
        context_quality: any;
        from_cache: any;
        token_usage: any;
        metadata: any;
        sources: any;
    }>;
    private getRecentHistory;
    private saveChatHistory;
    private updateTokenUsage;
    private generateSessionId;
    getUserHistory(userId: number, sessionId?: string, limit?: number): Promise<AiChatHistory[]>;
    getUserTokenStats(userId: number, days?: number): Promise<{
        period_days: number;
        daily_stats: AiTokenUsage[];
        summary: {
            total_tokens: number;
            total_requests: number;
            total_cost: number;
        };
    }>;
    getUserSessions(userId: number): Promise<{
        session_id: any;
        title: string;
        message_count: number;
        last_message_at: any;
    }[]>;
    getUserSummary(userId: number): Promise<{
        total_conversations: number;
        lifetime: {
            total_tokens: number;
            total_requests: number;
            total_cost: number;
        };
        this_month: {
            total_tokens: number;
            total_requests: number;
            total_cost: number;
        };
        language_breakdown: any[];
        mode_breakdown: any[];
    }>;
    getSystemStats(filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        summary: {
            total_tokens: number;
            total_requests: number;
            total_cost: number;
            active_users: number;
        };
        daily_stats: any[];
        quality_breakdown: any[];
        language_breakdown: any[];
    }>;
    getTopUsers(limit?: number, days?: number): Promise<{
        user_id: any;
        username: any;
        email: any;
        total_tokens: number;
        total_requests: number;
        total_cost: number;
    }[]>;
    getAllHistory(options: {
        page: number;
        limit: number;
        userId?: number;
    }): Promise<{
        history: AiChatHistory[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            total_pages: number;
        };
    }>;
    getUsersDetailedStats(options: {
        days: number;
        page: number;
        limit: number;
        sortBy: string;
        order: 'ASC' | 'DESC';
    }): Promise<{
        users: {
            rank: number;
            user_id: any;
            username: any;
            email: any;
            input_tokens: number;
            output_tokens: number;
            total_tokens: number;
            total_requests: number;
            cached_requests: number;
            error_requests: number;
            success_requests: number;
            cache_rate: string;
            error_rate: string;
            success_rate: string;
            total_cost: number;
            avg_cost_per_request: string;
            total_sessions: number;
            concise_mode_count: number;
            deep_mode_count: number;
            image_requests: number;
            file_requests: number;
            avg_processing_time_ms: number;
            first_activity: any;
            last_activity: any;
            last_chat_time: any;
        }[];
        summary: any;
        pagination: {
            page: number;
            limit: number;
            total: number;
            total_pages: number;
        };
        period: {
            days: number;
            start_date: string;
            end_date: string;
        };
    }>;
}
