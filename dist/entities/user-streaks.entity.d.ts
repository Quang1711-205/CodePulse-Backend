import { User } from './user.entity';
export declare class UserStreak {
    streak_id: number;
    user_id: number;
    current_streak_days: number;
    longest_streak_days: number;
    last_activity_date: Date;
    user: User;
}
