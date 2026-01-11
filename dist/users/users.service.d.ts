import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserLearningPath } from '../entities/user-learning-path.entity';
import { LearningPath } from '../entities/learning-path.entity';
import { AssignPathDto } from './dto/assign-path.dto';
export declare class UsersService {
    private userRepo;
    private ulpRepo;
    private pathRepo;
    constructor(userRepo: Repository<User>, ulpRepo: Repository<UserLearningPath>, pathRepo: Repository<LearningPath>);
    assignPath(dto: AssignPathDto): Promise<{
        success: boolean;
        pathId: number;
        pathName: string;
    }>;
    getUserPath(userId: number): Promise<{
        pathId: number;
        pathName: string;
        assignedAt: Date;
    }>;
}
