import { User } from './user.entity';
export declare class XpTransaction {
    transaction_id: number;
    user_id: number;
    xp_amount: number;
    transaction_type: 'exercise' | 'quiz' | 'challenge' | 'assessment' | 'bonus' | 'penalty';
    reference_id: number;
    reference_type: string;
    description: string;
    created_at: Date;
    user: User;
}
