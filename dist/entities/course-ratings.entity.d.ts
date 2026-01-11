import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';
export declare class CourseRating {
    rating_id: number;
    user_id: number;
    path_id: number;
    rating: number;
    review_text: string;
    created_at: Date;
    updated_at: Date;
    user: User;
    path: LearningPath;
}
