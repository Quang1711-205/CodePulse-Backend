import { User } from './user.entity';
export declare class UserActivityLog {
    log_id: number;
    user_id: number;
    activity_type: string;
    reference_id: number;
    reference_type: string;
    ip_address: string;
    user_agent: string;
    xpEarned: number;
    created_at: Date;
    user: User;
}
