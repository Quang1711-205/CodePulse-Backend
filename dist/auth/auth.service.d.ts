import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/entities/user.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare class AuthService {
    private userRepo;
    private pathProgressRepo;
    private jwtService;
    constructor(userRepo: Repository<User>, pathProgressRepo: Repository<UserPathProgress>, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        success: boolean;
        message: string;
        data: {
            token: string;
            user: {
                id: number;
                username: string;
                role: string;
                email: string;
                fullName: string;
                totalXp: number;
                hintPoints: number;
            };
            hasPath: boolean;
        };
    }>;
    login(dto: LoginDto): Promise<{
        success: boolean;
        message: string;
        data: {
            token: string;
            user: {
                id: number;
                username: string;
                email: string;
                fullName: string;
                role: string;
                avatarUrl: string;
                totalXp: number;
                hintPoints: number;
                lastLogin: Date;
            };
            hasPath: boolean;
        };
    }>;
    validateUser(userId: number): Promise<User>;
}
