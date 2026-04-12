import { DashboardService } from './dashboard.service';
import { DashboardResponseDto } from './dto/dashboard-response.dto';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getDashboard(req: any): Promise<DashboardResponseDto>;
    getDashboards(userId: number): Promise<DashboardResponseDto>;
    getWeeklyProgress(req: any, period?: 'this_week' | 'last_week'): Promise<import("./dto/dashboard-response.dto").WeeklyProgressDto>;
}
