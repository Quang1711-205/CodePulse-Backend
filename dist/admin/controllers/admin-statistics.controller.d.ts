import { AdminStatisticsService } from '../services/admin-statistics.service';
export declare class AdminStatisticsController {
    private readonly statisticsService;
    constructor(statisticsService: AdminStatisticsService);
    getOverview(): Promise<{
        success: boolean;
        data: {
            totalUsers: number;
            newUsersToday: number;
            userGrowth: number;
            activeUsersToday: number;
            maxStreak: number;
            totalCourses: number;
            activeCourses: number;
            totalExercises: number;
            totalSubmissions: number;
            submissionsToday: number;
            acceptanceRate: string | number;
            submissionGrowth: number;
            totalXP: number;
            avgXPPerUser: number;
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
    getSubmissionTrends(days: number): Promise<{
        success: boolean;
        data: {
            days: number;
            start_date: string;
            end_date: string;
            trends: any[];
        };
    }>;
    getEmotionDistribution(startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: {
            total_sessions: any;
            distribution: {
                state: any;
                count: number;
                percentage: string | number;
                color: any;
            }[];
        };
    }>;
    getRecentActivities(limit: number): Promise<{
        success: boolean;
        data: {
            activities: {
                id: number;
                user: {
                    id: number;
                    username: string;
                    full_name: string;
                    avatar: string;
                };
                action: any;
                action_type: string;
                reference_id: number;
                reference_type: string;
                xp_earned: number;
                time: Date;
                time_ago: string;
            }[];
            total: number;
        };
    }>;
    getTopUsersByXP(limit: number): Promise<{
        success: boolean;
        data: {
            top_users: {
                rank: number;
                user_id: number;
                username: string;
                full_name: string;
                email: string;
                avatar: string;
                total_xp: number;
                level: number;
                current_streak: number;
                solved_exercises: number;
            }[];
            total_users: number;
        };
    }>;
    getSubmissionsByDifficulty(): Promise<{
        success: boolean;
        data: {
            by_difficulty: {
                difficulty: any;
                difficulty_label: any;
                total_submissions: number;
                accepted_submissions: number;
                unique_users: number;
                acceptance_rate: string | number;
                avg_submissions_per_user: string | number;
            }[];
            total_submissions: number;
            total_accepted: number;
        };
    }>;
    getTokenUsageTrends(days: number): Promise<{
        success: boolean;
        data: {
            days: number;
            start_date: string;
            end_date: string;
            trends: any[];
            summary: {
                total_tokens: any;
                total_requests: any;
                total_cost: any;
                avg_daily_active_users: number;
            };
        };
    }>;
    getContextQualityStats(days: number): Promise<{
        success: boolean;
        data: {
            total_requests: any;
            distribution: {
                quality: string;
                label: string;
                count: number;
                percentage: string | number;
                color: string;
            }[];
        };
    }>;
    getLanguageStats(days: number): Promise<{
        success: boolean;
        data: {
            total_questions: any;
            top_languages: {
                language: any;
                count: number;
                percentage: string | number;
            }[];
        };
    }>;
    getKnowledgeBaseStats(): Promise<{
        success: boolean;
        data: {
            total_knowledge: any;
            active_knowledge: any;
            inactive_knowledge: number;
            total_usage: number;
            top_categories: any;
        };
    }>;
    getAIDashboardStats(days: number): Promise<{
        success: boolean;
        data: {
            token_trends: any;
            context_quality: any;
            language_stats: any;
            knowledge_stats: any;
        };
    }>;
    getUserGrowth(period?: 'daily' | 'weekly' | 'monthly'): Promise<{
        success: boolean;
        data: {
            period: "daily" | "weekly" | "monthly";
            registrations: any[];
            activeUsers: any[];
        };
    }>;
}
