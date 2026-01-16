"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminStatisticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../entities/user.entity");
const learning_path_entity_1 = require("../../entities/learning-path.entity");
const exercise_entity_1 = require("../../entities/exercise.entity");
const exercise_submissions_entity_1 = require("../../entities/exercise-submissions.entity");
const user_path_progress_entity_1 = require("../../entities/user-path-progress.entity");
const xp_transactions_entity_1 = require("../../entities/xp-transactions.entity");
let AdminStatisticsService = class AdminStatisticsService {
    constructor(userRepository, learningPathRepository, exerciseRepository, submissionRepository, pathProgressRepository, xpTransactionRepository) {
        this.userRepository = userRepository;
        this.learningPathRepository = learningPathRepository;
        this.exerciseRepository = exerciseRepository;
        this.submissionRepository = submissionRepository;
        this.pathProgressRepository = pathProgressRepository;
        this.xpTransactionRepository = xpTransactionRepository;
    }
    async getOverviewStatistics() {
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const today = new Date(now.setHours(0, 0, 0, 0));
        const [totalUsers, newUsersLast30Days, activeUsersLast7Days, totalCourses, activeCourses, totalLessons, totalExercises, totalSubmissions, submissionsToday, averageCompletionRate,] = await Promise.all([
            this.userRepository.count({ where: { is_active: true } }),
            this.userRepository.count({
                where: {
                    is_active: true,
                    created_at: (0, typeorm_2.Between)(last30Days, now),
                },
            }),
            this.userRepository.count({
                where: {
                    is_active: true,
                    last_login: (0, typeorm_2.Between)(last7Days, now),
                },
            }),
            this.learningPathRepository.count(),
            this.learningPathRepository.count({ where: { is_active: true } }),
            this.exerciseRepository
                .createQueryBuilder('exercise')
                .innerJoin('exercise.lesson', 'lesson')
                .where('lesson.is_active = :isActive', { isActive: true })
                .getCount(),
            this.exerciseRepository.count({ where: { is_active: true } }),
            this.submissionRepository.count(),
            this.submissionRepository.count({
                where: {
                    submitted_at: (0, typeorm_2.Between)(today, now),
                },
            }),
            this.pathProgressRepository
                .createQueryBuilder('progress')
                .select('AVG(progress.completion_percentage)', 'avg')
                .getRawOne(),
        ]);
        return {
            success: true,
            data: {
                users: {
                    total: totalUsers,
                    newLast30Days: newUsersLast30Days,
                    activeLast7Days: activeUsersLast7Days,
                    growthRate: totalUsers > 0 ? ((newUsersLast30Days / totalUsers) * 100).toFixed(2) : 0,
                },
                courses: {
                    total: totalCourses,
                    active: activeCourses,
                    inactive: totalCourses - activeCourses,
                },
                content: {
                    totalLessons,
                    totalExercises,
                },
                engagement: {
                    totalSubmissions,
                    submissionsToday,
                    averageCompletionRate: parseFloat(averageCompletionRate?.avg || 0).toFixed(2),
                },
            },
        };
    }
    async getUserStatistics(period) {
        const now = new Date();
        let startDate;
        let groupBy;
        switch (period) {
            case 'daily':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                groupBy = 'DATE(created_at)';
                break;
            case 'weekly':
                startDate = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000);
                groupBy = 'YEARWEEK(created_at)';
                break;
            case 'monthly':
                startDate = new Date(now.getTime() - 12 * 30 * 24 * 60 * 60 * 1000);
                groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
                break;
        }
        const registrations = await this.userRepository
            .createQueryBuilder('user')
            .select(groupBy, 'period')
            .addSelect('COUNT(*)', 'count')
            .where('user.created_at >= :startDate', { startDate })
            .groupBy('period')
            .orderBy('period', 'ASC')
            .getRawMany();
        const activeUsers = await this.userRepository
            .createQueryBuilder('user')
            .select(groupBy.replace('created_at', 'last_login'), 'period')
            .addSelect('COUNT(DISTINCT user.user_id)', 'count')
            .where('user.last_login >= :startDate', { startDate })
            .groupBy('period')
            .orderBy('period', 'ASC')
            .getRawMany();
        return {
            success: true,
            data: {
                period,
                registrations,
                activeUsers,
            },
        };
    }
    async getLearningStatistics() {
        const completedPaths = await this.pathProgressRepository.count({
            where: { is_completed: true },
        });
        const inProgressPaths = await this.pathProgressRepository.count({
            where: { is_completed: false },
        });
        const totalSubmissions = await this.submissionRepository.count();
        const acceptedSubmissions = await this.submissionRepository.count({
            where: { status: 'accepted' },
        });
        const exercisesByDifficulty = await this.exerciseRepository
            .createQueryBuilder('exercise')
            .select('exercise.difficulty', 'difficulty')
            .addSelect('COUNT(*)', 'count')
            .groupBy('exercise.difficulty')
            .getRawMany();
        const submissionsByDifficulty = await this.submissionRepository
            .createQueryBuilder('submission')
            .innerJoin('submission.exercise', 'exercise')
            .select('exercise.difficulty', 'difficulty')
            .addSelect('COUNT(*)', 'totalSubmissions')
            .addSelect('SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)', 'acceptedSubmissions')
            .groupBy('exercise.difficulty')
            .getRawMany();
        return {
            success: true,
            data: {
                pathProgress: {
                    completed: completedPaths,
                    inProgress: inProgressPaths,
                },
                submissions: {
                    total: totalSubmissions,
                    accepted: acceptedSubmissions,
                    acceptanceRate: totalSubmissions > 0
                        ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2)
                        : 0,
                },
                exercisesByDifficulty,
                submissionsByDifficulty: submissionsByDifficulty.map((item) => ({
                    difficulty: item.difficulty,
                    totalSubmissions: parseInt(item.totalSubmissions),
                    acceptedSubmissions: parseInt(item.acceptedSubmissions),
                    acceptanceRate: ((parseInt(item.acceptedSubmissions) / parseInt(item.totalSubmissions)) *
                        100).toFixed(2),
                })),
            },
        };
    }
    async getRevenueStatistics(startDate, endDate) {
        return {
            success: true,
            data: {
                message: 'Revenue statistics would be implemented based on payment system',
                totalRevenue: 0,
                period: { startDate, endDate },
            },
        };
    }
    async getEngagementMetrics() {
        const now = new Date();
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [dailyActiveUsers, weeklyActiveUsers, monthlyActiveUsers, avgSessionDuration, avgExercisesPerUser, totalXpEarned,] = await Promise.all([
            this.userRepository.count({
                where: {
                    last_login: (0, typeorm_2.Between)(new Date(now.setHours(0, 0, 0, 0)), now),
                },
            }),
            this.userRepository.count({
                where: {
                    last_login: (0, typeorm_2.Between)(last7Days, now),
                },
            }),
            this.userRepository.count({
                where: {
                    last_login: (0, typeorm_2.Between)(last30Days, now),
                },
            }),
            Promise.resolve(45),
            this.submissionRepository
                .createQueryBuilder('submission')
                .select('COUNT(*) / COUNT(DISTINCT submission.user_id)', 'avg')
                .getRawOne(),
            this.xpTransactionRepository
                .createQueryBuilder('xp')
                .select('SUM(xp.xp_amount)', 'total')
                .getRawOne(),
        ]);
        return {
            success: true,
            data: {
                activeUsers: {
                    daily: dailyActiveUsers,
                    weekly: weeklyActiveUsers,
                    monthly: monthlyActiveUsers,
                },
                engagement: {
                    avgSessionDurationMinutes: avgSessionDuration,
                    avgExercisesPerUser: parseFloat(avgExercisesPerUser?.avg || 0).toFixed(2),
                    totalXpEarned: parseInt(totalXpEarned?.total || 0),
                },
            },
        };
    }
};
exports.AdminStatisticsService = AdminStatisticsService;
exports.AdminStatisticsService = AdminStatisticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(2, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(4, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(5, (0, typeorm_1.InjectRepository)(xp_transactions_entity_1.XpTransaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminStatisticsService);
//# sourceMappingURL=admin-statistics.service.js.map