import { User } from './user.entity';
import { Badge } from './badges.entity';
export declare class UserBadge {
    user_badge_id: number;
    user_id: number;
    badge_id: number;
    earned_at: Date;
    user: User;
    badge: Badge;
}
