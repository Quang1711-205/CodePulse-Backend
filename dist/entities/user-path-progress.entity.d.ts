import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';
export declare class UserPathProgress {
    progress_id: number;
    user_id: number;
    path_id: number;
    started_at: Date;
    last_accessed: Date;
    completion_percentage: number;
    total_xp_earned: number;
    is_completed: boolean;
    completed_at: Date;
    user: User;
    path: LearningPath;
}
