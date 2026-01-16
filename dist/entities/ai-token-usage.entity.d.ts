import { User } from './user.entity';
export declare class AiTokenUsage {
    usage_id: number;
    user_id: number;
    usage_date: Date;
    total_input_tokens: number;
    total_output_tokens: number;
    total_tokens: number;
    total_requests: number;
    cached_requests: number;
    error_requests: number;
    estimated_daily_cost: number;
    created_at: Date;
    updated_at: Date;
    user: User;
}
