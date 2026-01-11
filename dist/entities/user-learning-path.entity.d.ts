import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';
export declare class UserLearningPath {
    id: number;
    userId: number;
    pathId: number;
    assignedAt: Date;
    user: User;
    path: LearningPath;
}
