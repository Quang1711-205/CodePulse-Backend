import { User } from './user.entity';
import { Challenge } from './challenges.entity';
export declare class UserChallenge {
    user_challenge_id: number;
    user_id: number;
    challenge_id: number;
    progress_value: number;
    status: 'not_started' | 'in_progress' | 'completed' | 'failed';
    is_completed: boolean;
    started_at: Date;
    completed_at: Date;
    failed_at: Date;
    user: User;
    challenge: Challenge;
}
