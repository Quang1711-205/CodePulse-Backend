import { PathSection } from './path-sections.entity';
import { UserPathProgress } from './user-path-progress.entity';
import { CourseRating } from './course-ratings.entity';
import { User } from './user.entity';
export declare class LearningPath {
    path_id: number;
    path_name: string;
    description: string;
    difficulty_level: 'beginner' | 'intermediate' | 'advanced';
    estimated_hours: number;
    display_order: number;
    is_active: boolean;
    image_url: string;
    created_at: Date;
    updated_at: Date;
    sections: PathSection[];
    user_progresses: UserPathProgress[];
    ratings: CourseRating[];
    users: User[];
}
