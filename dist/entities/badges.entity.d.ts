import { Challenge } from './challenges.entity';
import { UserBadge } from './user-badges.entity';
export declare class Badge {
    badge_id: number;
    badge_name: string;
    description: string;
    icon_url: string;
    badge_type: 'bronze' | 'silver' | 'gold' | 'platinum' | 'special';
    category: string;
    requirement_description: string;
    milestone_value: number;
    is_active: boolean;
    created_at: Date;
    challenges: Challenge[];
    user_badges: UserBadge[];
}
