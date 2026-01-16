import { AiChatService } from './ai-chat.service';
import { AskAIDto } from './dto/ask-ai.dto';
export declare class AiChatController {
    private readonly aiChatService;
    constructor(aiChatService: AiChatService);
    askAI(dto: AskAIDto, files: {
        image?: Express.Multer.File[];
        file?: Express.Multer.File[];
    }, req: any): Promise<{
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
    getHistory(sessionId: string, limit: number, req: any): Promise<{
        success: boolean;
        history: import("../entities/ai-chat-history.entity").AiChatHistory[];
    }>;
    getSessions(req: any): Promise<{
        success: boolean;
        sessions: {
            session_id: any;
            title: string;
            message_count: number;
            last_message_at: any;
        }[];
    }>;
    getTokenStats(days: number, req: any): Promise<{
        success: boolean;
        stats: {
            period_days: number;
            daily_stats: import("../entities/ai-token-usage.entity").AiTokenUsage[];
            summary: {
                total_tokens: number;
                total_requests: number;
                total_cost: number;
            };
        };
    }>;
    getSummary(req: any): Promise<{
        success: boolean;
        summary: {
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
        };
    }>;
}
export declare class AiChatAdminController {
    private readonly aiChatService;
    constructor(aiChatService: AiChatService);
    getSystemStats(startDate?: string, endDate?: string): Promise<{
        success: boolean;
        stats: {
            summary: {
                total_tokens: number;
                total_requests: number;
                total_cost: number;
                active_users: number;
            };
            daily_stats: any[];
            quality_breakdown: any[];
            language_breakdown: any[];
        };
    }>;
    getTopUsers(limit?: number, days?: number): Promise<{
        success: boolean;
        top_users: {
            user_id: any;
            username: any;
            email: any;
            total_tokens: number;
            total_requests: number;
            total_cost: number;
        }[];
    }>;
    getAllHistory(page?: number, limit?: number, userId?: number): Promise<{
        history: import("../entities/ai-chat-history.entity").AiChatHistory[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            total_pages: number;
        };
        success: boolean;
    }>;
    getUserStats(days?: number, page?: number, limit?: number, sortBy?: string, order?: 'ASC' | 'DESC'): Promise<{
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
        success: boolean;
    }>;
}
