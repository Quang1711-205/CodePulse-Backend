import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<{
        success: boolean;
        data: {
            overview: {
                totalUsers: number;
                activeUsers: number;
                totalCourses: number;
                totalExercises: number;
                totalSubmissions: number;
                todaySubmissions: number;
            };
            timestamp: Date;
        };
    }>;
}
