import { AdminStatisticsService } from '../services/admin-statistics.service';
export declare class AdminStatisticsController {
    private readonly statisticsService;
    constructor(statisticsService: AdminStatisticsService);
    getOverview(): Promise<{
        success: boolean;
        data: {
            users: {
                total: number;
                newLast30Days: number;
                activeLast7Days: number;
                growthRate: string | number;
            };
            courses: {
                total: number;
                active: number;
                inactive: number;
            };
            content: {
                totalLessons: number;
                totalExercises: number;
            };
            engagement: {
                totalSubmissions: number;
                submissionsToday: number;
                averageCompletionRate: string;
            };
        };
    }>;
    getUserStatistics(period?: 'daily' | 'weekly' | 'monthly'): Promise<{
        success: boolean;
        data: {
            period: "daily" | "weekly" | "monthly";
            registrations: any[];
            activeUsers: any[];
        };
    }>;
    getLearningStatistics(): Promise<{
        success: boolean;
        data: {
            pathProgress: {
                completed: number;
                inProgress: number;
            };
            submissions: {
                total: number;
                accepted: number;
                acceptanceRate: string | number;
            };
            exercisesByDifficulty: any[];
            submissionsByDifficulty: {
                difficulty: any;
                totalSubmissions: number;
                acceptedSubmissions: number;
                acceptanceRate: string;
            }[];
        };
    }>;
    getRevenueStatistics(startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: {
            message: string;
            totalRevenue: number;
            period: {
                startDate: string;
                endDate: string;
            };
        };
    }>;
    getEngagementMetrics(): Promise<{
        success: boolean;
        data: {
            activeUsers: {
                daily: number;
                weekly: number;
                monthly: number;
            };
            engagement: {
                avgSessionDurationMinutes: number;
                avgExercisesPerUser: string;
                totalXpEarned: number;
            };
        };
    }>;
}
