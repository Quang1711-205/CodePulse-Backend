import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
export declare class AdminStatisticsService {
    private userRepository;
    private learningPathRepository;
    private exerciseRepository;
    private submissionRepository;
    private pathProgressRepository;
    private xpTransactionRepository;
    constructor(userRepository: Repository<User>, learningPathRepository: Repository<LearningPath>, exerciseRepository: Repository<Exercise>, submissionRepository: Repository<ExerciseSubmission>, pathProgressRepository: Repository<UserPathProgress>, xpTransactionRepository: Repository<XpTransaction>);
    getOverviewStatistics(): Promise<{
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
    getUserStatistics(period: 'daily' | 'weekly' | 'monthly'): Promise<{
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
