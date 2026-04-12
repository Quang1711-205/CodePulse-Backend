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
const ai_token_usage_entity_1 = require("../../entities/ai-token-usage.entity");
const emotion_session_summary_entity_1 = require("../../emotion_analytics/entities/emotion-session-summary.entity");
const user_activity_logs_entity_1 = require("../../entities/user-activity-logs.entity");
const ai_chat_history_entity_1 = require("../../entities/ai-chat-history.entity");
const chatbot_knowledge_base_entity_1 = require("../../entities/chatbot-knowledge-base.entity");
const admin_knowledge_base_service_1 = require("./admin-knowledge-base.service");
let AdminStatisticsService = class AdminStatisticsService {
    constructor(userRepository, learningPathRepository, exerciseRepository, submissionRepository, pathProgressRepository, xpTransactionRepository, aiTokenUsageRepository, emotionSessionSummaryRepository, userActivityLogRepository, aiChatHistoryRepository, chatbotKnowledgeBaseRepository, knowledgeBaseService) {
        this.userRepository = userRepository;
        this.learningPathRepository = learningPathRepository;
        this.exerciseRepository = exerciseRepository;
        this.submissionRepository = submissionRepository;
        this.pathProgressRepository = pathProgressRepository;
        this.xpTransactionRepository = xpTransactionRepository;
        this.aiTokenUsageRepository = aiTokenUsageRepository;
        this.emotionSessionSummaryRepository = emotionSessionSummaryRepository;
        this.userActivityLogRepository = userActivityLogRepository;
        this.aiChatHistoryRepository = aiChatHistoryRepository;
        this.chatbotKnowledgeBaseRepository = chatbotKnowledgeBaseRepository;
        this.knowledgeBaseService = knowledgeBaseService;
    }
    async getOverviewStatistics() {
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [totalUsers, newUsersLast30Days, activeUsersLast7Days, activeUsersToday, totalCourses, activeCourses, totalLessons, totalExercises, totalSubmissions, submissionsToday, acceptedSubmissions, totalXP, avgXPPerUser, maxStreak,] = await Promise.all([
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
            this.userRepository
                .createQueryBuilder('u')
                .where('u.is_active = :isActive', { isActive: true })
                .andWhere("DATE(CONVERT_TZ(u.last_login, '+00:00', '+07:00')) = CURDATE()")
                .getCount(),
            this.learningPathRepository.count(),
            this.learningPathRepository.count({ where: { is_active: true } }),
            this.exerciseRepository
                .createQueryBuilder('exercise')
                .innerJoin('exercise.lesson', 'lesson')
                .where('lesson.is_active = :isActive', { isActive: true })
                .getCount(),
            this.exerciseRepository.count({ where: { is_active: true } }),
            this.submissionRepository.count(),
            this.submissionRepository
                .createQueryBuilder('s')
                .where("DATE(CONVERT_TZ(s.submitted_at, '+00:00', '+07:00')) = CURDATE()")
                .getCount(),
            this.submissionRepository.count({ where: { status: 'accepted' } }),
            this.xpTransactionRepository
                .createQueryBuilder('xp')
                .select('SUM(xp.xp_amount)', 'total')
                .getRawOne(),
            this.userRepository
                .createQueryBuilder('user')
                .select('AVG(user.total_xp)', 'avg')
                .getRawOne(),
            this.userRepository
                .createQueryBuilder('user')
                .select('MAX(user.current_streak)', 'max')
                .getRawOne(),
        ]);
        const totalUsersLast30Days = await this.userRepository.count({
            where: {
                is_active: true,
                created_at: (0, typeorm_2.Between)(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
            },
        });
        const userGrowth = totalUsersLast30Days > 0
            ? ((totalUsers - totalUsersLast30Days) / totalUsersLast30Days) * 100
            : 0;
        const submissionsLastPeriod = await this.submissionRepository.count({
            where: {
                submitted_at: (0, typeorm_2.Between)(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
            },
        });
        const submissionGrowth = submissionsLastPeriod > 0
            ? (((totalSubmissions - submissionsLastPeriod) / submissionsLastPeriod) * 100)
            : 0;
        const acceptanceRate = totalSubmissions > 0
            ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2)
            : 0;
        return {
            success: true,
            data: {
                totalUsers,
                newUsersToday: 0,
                userGrowth: Number(userGrowth.toFixed(1)),
                activeUsersToday,
                maxStreak: parseInt(maxStreak?.max || 0),
                totalCourses,
                activeCourses,
                totalExercises,
                totalSubmissions,
                submissionsToday,
                acceptanceRate,
                submissionGrowth: Number(submissionGrowth.toFixed(1)),
                totalXP: parseInt(totalXP?.total || 0),
                avgXPPerUser: parseFloat(avgXPPerUser?.avg || 0),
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
    async getSubmissionTrends(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);
        const submissions = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('DATE(submission.submitted_at)', 'date')
            .addSelect('COUNT(*)', 'total')
            .addSelect('SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
            .where('submission.submitted_at >= :startDate', { startDate })
            .groupBy('date')
            .orderBy('date', 'ASC')
            .getRawMany();
        const dateMap = new Map();
        submissions.forEach(s => {
            const key = s.date instanceof Date
                ? s.date.toISOString().split('T')[0]
                : String(s.date).substring(0, 10);
            dateMap.set(key, {
                total: parseInt(s.total),
                accepted: parseInt(s.accepted)
            });
        });
        const result = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const data = dateMap.get(dateStr) || { total: 0, accepted: 0 };
            result.push({
                date: dateStr,
                total_submissions: data.total,
                accepted_submissions: data.accepted,
                acceptance_rate: data.total > 0
                    ? ((data.accepted / data.total) * 100).toFixed(2)
                    : 0
            });
        }
        return {
            success: true,
            data: {
                days,
                start_date: startDate.toISOString().split('T')[0],
                end_date: new Date().toISOString().split('T')[0],
                trends: result
            }
        };
    }
    async getEmotionDistribution(startDate, endDate) {
        const queryBuilder = this.emotionSessionSummaryRepository
            .createQueryBuilder('summary')
            .select('summary.dominant_learning_state', 'state')
            .addSelect('COUNT(*)', 'count');
        if (startDate) {
            queryBuilder.andWhere('DATE(summary.created_at) >= :startDate', { startDate });
        }
        if (endDate) {
            queryBuilder.andWhere('DATE(summary.created_at) <= :endDate', { endDate });
        }
        const distribution = await queryBuilder
            .groupBy('summary.dominant_learning_state')
            .orderBy('count', 'DESC')
            .getRawMany();
        const total = distribution.reduce((sum, d) => sum + parseInt(d.count), 0);
        const stateColors = {
            frustrated: '#ef4444',
            confused: '#f97316',
            tired: '#a855f7',
            exploring: '#3b82f6',
            steady_working: '#10b981',
            flow: '#06b6d4',
            confident: '#14b8a6',
            excited: '#eab308'
        };
        return {
            success: true,
            data: {
                total_sessions: total,
                distribution: distribution.map(d => ({
                    state: d.state,
                    count: parseInt(d.count),
                    percentage: total > 0 ? ((parseInt(d.count) / total) * 100).toFixed(2) : 0,
                    color: stateColors[d.state] || '#6b7280'
                }))
            }
        };
    }
    async getRecentActivities(limit = 20) {
        const activities = await this.userActivityLogRepository
            .createQueryBuilder('log')
            .leftJoinAndSelect('log.user', 'user')
            .select([
            'log.log_id',
            'log.activity_type',
            'log.reference_id',
            'log.reference_type',
            'log.xp_earned',
            'log.created_at',
            'user.user_id',
            'user.username',
            'user.full_name',
            'user.avatar_url'
        ])
            .orderBy('log.created_at', 'DESC')
            .take(limit)
            .getMany();
        const activityLabels = {
            login: 'Đăng nhập',
            logout: 'Đăng xuất',
            lesson_view: 'Xem bài học',
            exercise_view: 'Xem bài tập',
            exercise_submit: 'Nộp bài tập',
            quiz_start: 'Bắt đầu quiz',
            quiz_complete: 'Hoàn thành quiz',
            assessment_start: 'Bắt đầu đánh giá',
            assessment_complete: 'Hoàn thành đánh giá',
            hint_used: 'Sử dụng gợi ý',
            comment_posted: 'Bình luận',
            challenge_started: 'Bắt đầu thử thách',
            challenge_completed: 'Hoàn thành thử thách',
            badge_earned: 'Nhận huy hiệu'
        };
        const formattedActivities = activities.map(activity => ({
            id: activity.log_id,
            user: {
                id: activity.user?.user_id,
                username: activity.user?.username,
                full_name: activity.user?.full_name,
                avatar: activity.user?.avatar_url
            },
            action: activityLabels[activity.activity_type] || activity.activity_type,
            action_type: activity.activity_type,
            reference_id: activity.reference_id,
            reference_type: activity.reference_type,
            xp_earned: activity.xpEarned,
            time: activity.created_at,
            time_ago: this.getTimeAgo(activity.created_at)
        }));
        return {
            success: true,
            data: {
                activities: formattedActivities,
                total: formattedActivities.length
            }
        };
    }
    async getTopUsersByXP(limit = 10) {
        const topUsers = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.user_id',
            'user.username',
            'user.full_name',
            'user.email',
            'user.avatar_url',
            'user.total_xp',
            'user.level',
            'user.current_streak'
        ])
            .where('user.is_active = :isActive', { isActive: true })
            .orderBy('user.total_xp', 'DESC')
            .take(limit)
            .getMany();
        const userIds = topUsers.map(u => u.user_id);
        if (userIds.length === 0) {
            return { success: true, data: { top_users: [], total_users: 0 } };
        }
        const solvedCounts = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('submission.user_id', 'user_id')
            .addSelect('COUNT(DISTINCT submission.exercise_id)', 'solved_count')
            .where('submission.user_id IN (:...userIds)', { userIds })
            .andWhere('submission.status = :status', { status: 'accepted' })
            .groupBy('submission.user_id')
            .getRawMany();
        const solvedMap = new Map();
        solvedCounts.forEach(s => {
            solvedMap.set(Number(s.user_id), parseInt(s.solved_count));
        });
        const formattedUsers = topUsers.map((user, index) => ({
            rank: index + 1,
            user_id: user.user_id,
            username: user.username,
            full_name: user.full_name,
            email: user.email,
            avatar: user.avatar_url,
            total_xp: user.total_xp ?? 0,
            level: user.level ?? 0,
            current_streak: user.current_streak ?? 0,
            solved_exercises: solvedMap.get(user.user_id) || 0
        }));
        return {
            success: true,
            data: {
                top_users: formattedUsers,
                total_users: formattedUsers.length
            }
        };
    }
    async getSubmissionsByDifficulty() {
        const stats = await this.submissionRepository
            .createQueryBuilder('submission')
            .innerJoin('submission.exercise', 'exercise')
            .select('exercise.difficulty', 'difficulty')
            .addSelect('COUNT(*)', 'total_submissions')
            .addSelect('SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)', 'accepted_submissions')
            .addSelect('COUNT(DISTINCT submission.user_id)', 'unique_users')
            .groupBy('exercise.difficulty')
            .getRawMany();
        const difficultyLabels = {
            easy: 'Dễ',
            medium: 'Trung bình',
            hard: 'Khó'
        };
        const formattedStats = stats.map(stat => {
            const total = parseInt(stat.total_submissions);
            const accepted = parseInt(stat.accepted_submissions);
            return {
                difficulty: stat.difficulty,
                difficulty_label: difficultyLabels[stat.difficulty] || stat.difficulty,
                total_submissions: total,
                accepted_submissions: accepted,
                unique_users: parseInt(stat.unique_users),
                acceptance_rate: total > 0 ? ((accepted / total) * 100).toFixed(2) : 0,
                avg_submissions_per_user: stat.unique_users > 0
                    ? (total / parseInt(stat.unique_users)).toFixed(2)
                    : 0
            };
        });
        const order = { easy: 1, medium: 2, hard: 3 };
        formattedStats.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
        return {
            success: true,
            data: {
                by_difficulty: formattedStats,
                total_submissions: formattedStats.reduce((sum, s) => sum + s.total_submissions, 0),
                total_accepted: formattedStats.reduce((sum, s) => sum + s.accepted_submissions, 0)
            }
        };
    }
    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now.getTime() - new Date(date).getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        if (diffMins < 1)
            return 'Vừa xong';
        if (diffMins < 60)
            return `${diffMins} phút trước`;
        if (diffHours < 24)
            return `${diffHours} giờ trước`;
        if (diffDays === 1)
            return 'Hôm qua';
        if (diffDays < 7)
            return `${diffDays} ngày trước`;
        if (diffDays < 30)
            return `${Math.floor(diffDays / 7)} tuần trước`;
        return `${Math.floor(diffDays / 30)} tháng trước`;
    }
    async getTokenUsageTrends(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);
        const tokenData = await this.aiTokenUsageRepository
            .createQueryBuilder('usage')
            .select('usage.usage_date', 'date')
            .addSelect('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .addSelect('COUNT(DISTINCT usage.user_id)', 'active_users')
            .where('usage.usage_date >= :startDate', { startDate })
            .groupBy('usage.usage_date')
            .orderBy('usage.usage_date', 'ASC')
            .getRawMany();
        const dateMap = new Map();
        tokenData.forEach(d => {
            const key = d.date instanceof Date
                ? d.date.toISOString().split('T')[0]
                : String(d.date).substring(0, 10);
            dateMap.set(key, {
                total_tokens: parseInt(d.total_tokens),
                total_requests: parseInt(d.total_requests),
                total_cost: parseFloat(d.total_cost),
                active_users: parseInt(d.active_users),
            });
        });
        const result = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const data = dateMap.get(dateStr) || {
                total_tokens: 0,
                total_requests: 0,
                total_cost: 0,
                active_users: 0,
            };
            result.push({
                date: dateStr,
                ...data,
            });
        }
        return {
            success: true,
            data: {
                days,
                start_date: startDate.toISOString().split('T')[0],
                end_date: new Date().toISOString().split('T')[0],
                trends: result,
                summary: {
                    total_tokens: result.reduce((sum, d) => sum + d.total_tokens, 0),
                    total_requests: result.reduce((sum, d) => sum + d.total_requests, 0),
                    total_cost: result.reduce((sum, d) => sum + d.total_cost, 0),
                    avg_daily_active_users: result.reduce((sum, d) => sum + d.active_users, 0) / days,
                },
            },
        };
    }
    async getContextQualityStats(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);
        const qualityStats = await this.aiChatHistoryRepository
            .createQueryBuilder('chat')
            .select('chat.context_quality', 'quality')
            .addSelect('COUNT(*)', 'count')
            .where('chat.created_at >= :startDate', { startDate })
            .groupBy('chat.context_quality')
            .getRawMany();
        const total = qualityStats.reduce((sum, q) => sum + parseInt(q.count), 0);
        const qualityOrder = ['excellent', 'good', 'fair', 'limited', 'out_of_scope', 'error', 'cached'];
        const formattedStats = qualityOrder
            .filter(q => qualityStats.some(s => s.quality === q))
            .map(q => {
            const stat = qualityStats.find(s => s.quality === q);
            const count = stat ? parseInt(stat.count) : 0;
            return {
                quality: q,
                label: this.getQualityLabel(q),
                count,
                percentage: total > 0 ? ((count / total) * 100).toFixed(2) : 0,
                color: this.getQualityColor(q),
            };
        });
        return {
            success: true,
            data: {
                total_requests: total,
                distribution: formattedStats,
            },
        };
    }
    async getLanguageStats(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);
        const languageStats = await this.aiChatHistoryRepository
            .createQueryBuilder('chat')
            .select('chat.question_language', 'language')
            .addSelect('COUNT(*)', 'count')
            .where('chat.created_at >= :startDate', { startDate })
            .andWhere('chat.question_language IS NOT NULL')
            .groupBy('chat.question_language')
            .orderBy('count', 'DESC')
            .limit(10)
            .getRawMany();
        const total = languageStats.reduce((sum, l) => sum + parseInt(l.count), 0);
        return {
            success: true,
            data: {
                total_questions: total,
                top_languages: languageStats.map(l => ({
                    language: l.language,
                    count: parseInt(l.count),
                    percentage: total > 0 ? ((parseInt(l.count) / total) * 100).toFixed(2) : 0,
                })),
            },
        };
    }
    async getKnowledgeBaseStats() {
        try {
            const result = await this.knowledgeBaseService.getKnowledgeStats();
            const d = result.data;
            return {
                success: true,
                data: {
                    total_knowledge: d.total ?? 0,
                    active_knowledge: d.active ?? 0,
                    inactive_knowledge: (d.total ?? 0) - (d.active ?? 0),
                    total_usage: d.totalUsage ?? 0,
                    top_categories: d.byLanguage?.map((l) => ({
                        category: l.name ?? l.language,
                        count: l.count,
                    })) ?? [],
                },
            };
        }
        catch (e) {
            console.warn('[KnowledgeBaseStats] FastAPI unreachable:', e.message);
            return {
                success: false,
                data: {
                    total_knowledge: 0, active_knowledge: 0,
                    inactive_knowledge: 0, total_usage: 0, top_categories: [],
                },
            };
        }
    }
    async getAIDashboardStats(days = 30) {
        const [tokenResult, contextResult, languageResult, knowledgeResult] = await Promise.allSettled([
            this.getTokenUsageTrends(days),
            this.getContextQualityStats(days),
            this.getLanguageStats(days),
            this.getKnowledgeBaseStats(),
        ]);
        const getValue = (result, fallback) => result.status === 'fulfilled' ? result.value.data : fallback;
        return {
            success: true,
            data: {
                token_trends: getValue(tokenResult, { trends: [], summary: {} }),
                context_quality: getValue(contextResult, { total_requests: 0, distribution: [] }),
                language_stats: getValue(languageResult, { total_questions: 0, top_languages: [] }),
                knowledge_stats: getValue(knowledgeResult, { total_knowledge: 0, active_knowledge: 0, top_categories: [] }),
            },
        };
    }
    getQualityLabel(quality) {
        const labels = {
            excellent: 'Xuất sắc',
            good: 'Tốt',
            fair: 'Trung bình',
            limited: 'Hạn chế',
            out_of_scope: 'Ngoài phạm vi',
            error: 'Lỗi',
            cached: 'Cache',
        };
        return labels[quality] || quality;
    }
    getQualityColor(quality) {
        const colors = {
            excellent: '#10b981',
            good: '#3b82f6',
            fair: '#f59e0b',
            limited: '#ef4444',
            out_of_scope: '#6b7280',
            error: '#dc2626',
            cached: '#8b5cf6',
        };
        return colors[quality] || '#6b7280';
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
    __param(6, (0, typeorm_1.InjectRepository)(ai_token_usage_entity_1.AiTokenUsage)),
    __param(7, (0, typeorm_1.InjectRepository)(emotion_session_summary_entity_1.EmotionSessionSummary)),
    __param(8, (0, typeorm_1.InjectRepository)(user_activity_logs_entity_1.UserActivityLog)),
    __param(9, (0, typeorm_1.InjectRepository)(ai_chat_history_entity_1.AiChatHistory)),
    __param(10, (0, typeorm_1.InjectRepository)(chatbot_knowledge_base_entity_1.ChatbotKnowledgeBase)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        admin_knowledge_base_service_1.AdminKnowledgeBaseService])
], AdminStatisticsService);
//# sourceMappingURL=admin-statistics.service.js.map