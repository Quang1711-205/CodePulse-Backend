import { User } from './user.entity';
import { PathSection } from './path-sections.entity';
export declare class UserSectionProgress {
    section_progress_id: number;
    user_id: number;
    section_id: number;
    started_at: Date;
    completion_percentage: number;
    is_completed: boolean;
    completed_at: Date;
    user: User;
    section: PathSection;
}
