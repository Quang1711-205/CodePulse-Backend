import { User } from './user.entity';
export declare class WeeklyLeaderboard {
    weekly_rank_id: number;
    user_id: number;
    week_start_date: Date;
    week_end_date: Date;
    weekly_xp: number;
    rank_position: number;
    last_updated: Date;
    user: User;
}
