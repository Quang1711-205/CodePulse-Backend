import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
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
    getProfile(req: any): Promise<import("../entities/user.entity").User>;
}
