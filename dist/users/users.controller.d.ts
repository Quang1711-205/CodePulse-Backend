import { UsersService } from './users.service';
import { AssignPathDto } from './dto/assign-path.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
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
