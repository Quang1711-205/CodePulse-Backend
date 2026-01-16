import { UserProfileService } from './user-profile.service';
import { UpdateProfileDto, ChangePasswordDto } from './dto/profile.dto';
export declare class UserProfileController {
    private readonly profileService;
    constructor(profileService: UserProfileService);
    getProfile(req: any): Promise<import("./dto/profile.dto").UserProfileResponseDto>;
    updateProfile(req: any, dto: UpdateProfileDto): Promise<import("../entities/user.entity").User>;
    changePassword(req: any, dto: ChangePasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getActivities(req: any, page?: number, limit?: number): Promise<import("./dto/profile.dto").UserActivityResponseDto>;
    getStats(req: any): Promise<import("./dto/profile.dto").UserStatsResponseDto>;
}
