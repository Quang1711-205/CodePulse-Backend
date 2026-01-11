import { User } from './user.entity';
export declare class GlobalLeaderboard {
    rank_id: number;
    user_id: number;
    total_xp: number;
    rank_position: number;
    last_updated: Date;
    user: User;
}
