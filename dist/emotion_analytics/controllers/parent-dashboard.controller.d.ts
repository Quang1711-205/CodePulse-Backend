import { ParentDashboardService } from '../services/parent-dashboard.service';
export declare class ParentDashboardController {
    private readonly parentDashboardService;
    constructor(parentDashboardService: ParentDashboardService);
    getOverview(userId: string): Promise<import("../services/parent-dashboard.service").ParentOverviewDto>;
    getTrends(userId: string, period?: 'week' | 'month'): Promise<import("../services/parent-dashboard.service").ParentTrendsDto>;
    getAlerts(userId: string): Promise<import("../services/parent-dashboard.service").ParentAlertDto[]>;
    getSuggestions(userId: string): Promise<import("../services/parent-dashboard.service").ParentSuggestionDto[]>;
    getWeeklyReport(userId: string): Promise<{
        period: {
            start: Date;
            end: Date;
        };
        summary: {
            overall: string;
            weekSummary: string;
            totalDays: number;
            goodDays: number;
            okayDays: number;
            difficultDays: number;
        };
        highlights: string[];
        activeAlerts: import("../services/parent-dashboard.service").ParentAlertDto[];
        suggestions: import("../services/parent-dashboard.service").ParentSuggestionDto[];
        generatedAt: Date;
    }>;
}
