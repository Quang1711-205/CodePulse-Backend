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
exports.UserProfileService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcrypt");
const user_entity_1 = require("../entities/user.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_streaks_entity_1 = require("../entities/user-streaks.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_badges_entity_1 = require("../entities/user-badges.entity");
const badges_entity_1 = require("../entities/badges.entity");
const user_activity_logs_entity_1 = require("../entities/user-activity-logs.entity");
const global_leaderboard_entity_1 = require("../entities/global-leaderboard.entity");
const weekly_leaderboard_entity_1 = require("../entities/weekly-leaderboard.entity");
const review_quiz_attempts_entity_1 = require("../entities/review-quiz-attempts.entity");
const user_challenges_entity_1 = require("../entities/user-challenges.entity");
const exercise_comments_entity_1 = require("../entities/exercise-comments.entity");
let UserProfileService = class UserProfileService {
    constructor(userRepo, lessonProgressRepo, pathProgressRepo, streakRepo, submissionRepo, userBadgeRepo, badgeRepo, activityRepo, globalLeaderboardRepo, weeklyLeaderboardRepo, quizAttemptRepo, challengeRepo, commentRepo) {
        this.userRepo = userRepo;
        this.lessonProgressRepo = lessonProgressRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.streakRepo = streakRepo;
        this.submissionRepo = submissionRepo;
        this.userBadgeRepo = userBadgeRepo;
        this.badgeRepo = badgeRepo;
        this.activityRepo = activityRepo;
        this.globalLeaderboardRepo = globalLeaderboardRepo;
        this.weeklyLeaderboardRepo = weeklyLeaderboardRepo;
        this.quizAttemptRepo = quizAttemptRepo;
        this.challengeRepo = challengeRepo;
        this.commentRepo = commentRepo;
    }
    async getProfile(userId) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const [stats, badges, recentAchievements, learningPaths] = await Promise.all([
            this.getUserStats(userId),
            this.getUserBadges(userId),
            this.getRecentAchievements(userId),
            this.getLearningPathsProgress(userId),
        ]);
        const level = this.calculateLevel(user.total_xp);
        const nextLevelXp = this.getNextLevelXp(level);
        return {
            userId: user.user_id,
            username: user.username,
            email: user.email,
            fullName: user.full_name,
            avatarUrl: user.avatar_url,
            totalXp: user.total_xp,
            hintPoints: user.hint_points,
            level,
            nextLevelXp,
            memberSince: user.created_at,
            lastLogin: user.last_login,
            stats,
            badges,
            recentAchievements,
            learningPaths,
        };
    }
    async updateProfile(userId, dto) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (dto.fullName) {
            user.full_name = dto.fullName;
        }
        if (dto.avatarUrl) {
            user.avatar_url = dto.avatarUrl;
        }
        return this.userRepo.save(user);
    }
    async changePassword(userId, dto) {
        if (dto.newPassword !== dto.confirmPassword) {
            throw new common_1.BadRequestException('Passwords do not match');
        }
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const isValidPassword = await bcrypt.compare(dto.currentPassword, user.password_hash);
        if (!isValidPassword) {
            throw new common_1.BadRequestException('Current password is incorrect');
        }
        user.password_hash = await bcrypt.hash(dto.newPassword, 10);
        await this.userRepo.save(user);
    }
    async getUserStats(userId) {
        const totalLessonsCompleted = await this.lessonProgressRepo.count({
            where: { user_id: userId, is_completed: true },
        });
        const exerciseStats = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .select('COUNT(DISTINCT es.exercise_id)', 'completed')
            .addSelect('COUNT(*)', 'total')
            .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
            .getRawOne();
        const totalQuizzesCompleted = await this.quizAttemptRepo.count({
            where: {
                user_id: userId,
                status: 'passed',
            },
        });
        const totalBadges = await this.userBadgeRepo.count({ where: { user_id: userId } });
        const streak = await this.streakRepo.findOne({ where: { user_id: userId } });
        const globalRank = await this.globalLeaderboardRepo.findOne({
            where: { user_id: userId },
            select: ['rank_position'],
        });
        return {
            totalLessonsCompleted,
            totalExercisesCompleted: parseInt(exerciseStats?.completed) || 0,
            totalQuizzesCompleted,
            totalBadges,
            currentStreak: streak?.current_streak_days || 0,
            longestStreak: streak?.longest_streak_days || 0,
            globalRank: globalRank?.rank_position || 0,
            totalSubmissions: parseInt(exerciseStats?.total) || 0,
            acceptedSubmissions: parseInt(exerciseStats?.accepted) || 0,
            acceptanceRate: exerciseStats?.total > 0
                ? (exerciseStats.accepted / exerciseStats.total) * 100
                : 0,
        };
    }
    async getUserBadges(userId) {
        const userBadges = await this.userBadgeRepo
            .createQueryBuilder('ub')
            .leftJoinAndSelect('ub.badge', 'b')
            .where('ub.user_id = :userId', { userId })
            .orderBy('ub.earned_at', 'DESC')
            .getMany();
        return userBadges.map((ub) => ({
            badgeId: ub.badge.badge_id,
            badgeName: ub.badge.badge_name,
            description: ub.badge.description,
            iconUrl: ub.badge.icon_url,
            badgeType: ub.badge.badge_type,
            earnedAt: ub.earned_at,
        }));
    }
    async getRecentAchievements(userId) {
        const activities = await this.activityRepo
            .createQueryBuilder('a')
            .where('a.user_id = :userId', { userId })
            .andWhere('a.activity_type IN (:...types)', {
            types: ['badge_earned', 'challenge_completed', 'assessment_complete'],
        })
            .orderBy('a.created_at', 'DESC')
            .limit(10)
            .getMany();
        return activities.map((a) => ({
            type: a.activity_type,
            title: this.getAchievementTitle(a.activity_type),
            description: this.getAchievementDescription(a),
            timestamp: a.created_at,
            xpEarned: 0,
        }));
    }
    async getLearningPathsProgress(userId) {
        const pathsProgress = await this.pathProgressRepo
            .createQueryBuilder('upp')
            .leftJoinAndSelect('upp.path', 'lp')
            .where('upp.user_id = :userId', { userId })
            .orderBy('upp.last_accessed', 'DESC')
            .getMany();
        return pathsProgress.map((p) => ({
            pathId: p.path.path_id,
            pathName: p.path.path_name,
            completionPercentage: p.completion_percentage,
            isCompleted: p.is_completed,
            startedAt: p.started_at,
            completedAt: p.completed_at,
        }));
    }
    async getUserActivities(userId, page = 1, limit = 20) {
        const [activities, total] = await this.activityRepo.findAndCount({
            where: { user_id: userId },
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return {
            totalActivities: total,
            activities: activities.map((a) => ({
                activityType: a.activity_type,
                description: this.getActivityDescription(a),
                timestamp: a.created_at,
                metadata: {
                    referenceId: a.reference_id,
                    referenceType: a.reference_type,
                },
            })),
        };
    }
    async getDetailedStats(userId) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        const level = this.calculateLevel(user.total_xp);
        const [globalRank, weeklyRank] = await Promise.all([
            this.globalLeaderboardRepo.findOne({
                where: { user_id: userId },
                select: ['rank_position'],
            }),
            this.weeklyLeaderboardRepo.findOne({
                where: { user_id: userId },
                order: { week_start_date: 'DESC' },
                select: ['rank_position'],
            }),
        ]);
        const [totalLessons, completedLessons] = await Promise.all([
            this.lessonProgressRepo.count({ where: { user_id: userId } }),
            this.lessonProgressRepo.count({ where: { user_id: userId, is_completed: true } }),
        ]);
        const exerciseStats = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .select('COUNT(DISTINCT es.exercise_id)', 'totalExercises')
            .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'completed')
            .addSelect('COUNT(*)', 'totalSubmissions')
            .addSelect('AVG(es.score)', 'avgScore')
            .addSelect('MIN(es.execution_time_ms)', 'fastestTime')
            .getRawOne();
        const totalQuizzes = await this.quizAttemptRepo.count({ where: { user_id: userId } });
        const completedQuizzes = await this.quizAttemptRepo.count({
            where: { user_id: userId, status: 'passed' },
        });
        const streak = await this.streakRepo.findOne({ where: { user_id: userId } });
        const totalLoginDays = await this.activityRepo
            .createQueryBuilder('a')
            .where('a.user_id = :userId', { userId })
            .andWhere('a.activity_type = :type', { type: 'login' })
            .select('COUNT(DISTINCT DATE(a.created_at))', 'days')
            .getRawOne();
        const [totalBadges, completedChallenges, totalComments] = await Promise.all([
            this.userBadgeRepo.count({ where: { user_id: userId } }),
            this.challengeRepo.count({ where: { user_id: userId, is_completed: true } }),
            this.commentRepo.count({ where: { user_id: userId } }),
        ]);
        const helpfulComments = await this.commentRepo
            .createQueryBuilder('ec')
            .where('ec.user_id = :userId', { userId })
            .andWhere('ec.likes_count > 0')
            .getCount();
        return {
            overview: {
                totalXp: user.total_xp,
                level,
                globalRank: globalRank?.rank_position || 0,
                weeklyRank: weeklyRank?.rank_position || 0,
            },
            learning: {
                totalLessons,
                completedLessons,
                totalExercises: parseInt(exerciseStats?.totalExercises) || 0,
                completedExercises: parseInt(exerciseStats?.completed) || 0,
                totalQuizzes,
                completedQuizzes,
            },
            performance: {
                totalSubmissions: parseInt(exerciseStats?.totalSubmissions) || 0,
                acceptedSubmissions: parseInt(exerciseStats?.completed) || 0,
                acceptanceRate: exerciseStats?.totalSubmissions > 0
                    ? (exerciseStats.completed / exerciseStats.totalSubmissions) * 100
                    : 0,
                averageScore: parseFloat(exerciseStats?.avgScore) || 0,
                fastestSolveTime: parseInt(exerciseStats?.fastestTime) || 0,
                totalTimeSpent: 0,
            },
            engagement: {
                currentStreak: streak?.current_streak_days || 0,
                longestStreak: streak?.longest_streak_days || 0,
                totalLoginDays: parseInt(totalLoginDays?.days) || 0,
                lastLoginDate: user.last_login,
            },
            achievements: {
                totalBadges,
                completedChallenges,
                totalComments,
                helpfulCommentsCount: helpfulComments,
            },
        };
    }
    calculateLevel(xp) {
        return Math.floor(xp / 100);
    }
    getNextLevelXp(currentLevel) {
        return (currentLevel + 1) * 100;
    }
    getActivityDescription(activity) {
        const descriptions = {
            login: 'Đăng nhập',
            exercise_submit: 'Nộp bài tập',
            quiz_complete: 'Hoàn thành quiz',
            lesson_view: 'Xem bài học',
            challenge_completed: 'Hoàn thành thử thách',
            badge_earned: 'Nhận huy hiệu',
            comment_posted: 'Đăng bình luận',
        };
        return descriptions[activity.activityType] || activity.activityType;
    }
    getAchievementTitle(type) {
        const titles = {
            badge_earned: 'Huy hiệu mới',
            challenge_completed: 'Hoàn thành thử thách',
            assessment_complete: 'Hoàn thành kiểm tra',
        };
        return titles[type] || type;
    }
    getAchievementDescription(activity) {
        return `Đã đạt được ${activity.activityType}`;
    }
};
exports.UserProfileService = UserProfileService;
exports.UserProfileService = UserProfileService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(2, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(3, (0, typeorm_1.InjectRepository)(user_streaks_entity_1.UserStreak)),
    __param(4, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(5, (0, typeorm_1.InjectRepository)(user_badges_entity_1.UserBadge)),
    __param(6, (0, typeorm_1.InjectRepository)(badges_entity_1.Badge)),
    __param(7, (0, typeorm_1.InjectRepository)(user_activity_logs_entity_1.UserActivityLog)),
    __param(8, (0, typeorm_1.InjectRepository)(global_leaderboard_entity_1.GlobalLeaderboard)),
    __param(9, (0, typeorm_1.InjectRepository)(weekly_leaderboard_entity_1.WeeklyLeaderboard)),
    __param(10, (0, typeorm_1.InjectRepository)(review_quiz_attempts_entity_1.ReviewQuizAttempt)),
    __param(11, (0, typeorm_1.InjectRepository)(user_challenges_entity_1.UserChallenge)),
    __param(12, (0, typeorm_1.InjectRepository)(exercise_comments_entity_1.ExerciseComment)),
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
        typeorm_2.Repository,
        typeorm_2.Repository])
], UserProfileService);
//# sourceMappingURL=user-profile.service.js.map