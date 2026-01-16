import { User } from './user.entity';
export declare class AiChatHistory {
    chat_id: number;
    user_id: number;
    session_id: string;
    user_question: string;
    question_language: string;
    mode: 'concise' | 'deep';
    ai_response: string;
    context_quality: string;
    from_cache: boolean;
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
    estimated_cost: number;
    had_image: boolean;
    had_file: boolean;
    knowledge_sources_count: number;
    file_sources_count: number;
    processing_time_ms: number;
    fastapi_response_time_ms: number;
    request_metadata: any;
    created_at: Date;
    user: User;
}
