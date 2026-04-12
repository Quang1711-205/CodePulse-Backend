import { StatisticsService } from './statistics.service';
export declare class StatisticsController {
    private readonly statisticsService;
    constructor(statisticsService: StatisticsService);
    getLearningStats(req: any): Promise<import("./dto/statistics.dto").LearningStatsDto>;
    getTimeStats(req: any): Promise<import("./dto/statistics.dto").TimeStatsDto>;
    getActivityStats(req: any): Promise<import("./dto/statistics.dto").ActivityStatsDto>;
    getPerformanceStats(req: any): Promise<import("./dto/statistics.dto").PerformanceStatsDto>;
    getComparisonStats(req: any): Promise<import("./dto/statistics.dto").ComparisonStatsDto>;
    getWeeklyActivity(req: any): Promise<import("./dto/statistics.dto").WeeklyActivityDto>;
    getMonthlyProgress(req: any, month?: string, year?: string): Promise<import("./dto/statistics.dto").MonthlyProgressDto>;
}
