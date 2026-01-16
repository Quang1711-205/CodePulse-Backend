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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_streaks_entity_1 = require("../entities/user-streaks.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_badges_entity_1 = require("../entities/user-badges.entity");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const user_activity_logs_entity_1 = require("../entities/user-activity-logs.entity");
const user_challenges_entity_1 = require("../entities/user-challenges.entity");
const xp_transactions_entity_1 = require("../entities/xp-transactions.entity");
const global_leaderboard_entity_1 = require("../entities/global-leaderboard.entity");
const weekly_leaderboard_entity_1 = require("../entities/weekly-leaderboard.entity");
const notification_entity_1 = require("../entities/notification.entity");
let DashboardService = class DashboardService {
    constructor(userRepo, lessonProgressRepo, pathProgressRepo, streakRepo, submissionRepo, badgeRepo, pathRepo, notificationRepo, activityRepo, challengeRepo, xpRepo, leaderboardRepo, weeklyLeaderboardRepo) {
        this.userRepo = userRepo;
        this.lessonProgressRepo = lessonProgressRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.streakRepo = streakRepo;
        this.submissionRepo = submissionRepo;
        this.badgeRepo = badgeRepo;
        this.pathRepo = pathRepo;
        this.notificationRepo = notificationRepo;
        this.activityRepo = activityRepo;
        this.challengeRepo = challengeRepo;
        this.xpRepo = xpRepo;
        this.leaderboardRepo = leaderboardRepo;
        this.weeklyLeaderboardRepo = weeklyLeaderboardRepo;
    }
    async getDashboard(userId) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const [userInfo, continueLearning, quickStats, recommendations, notifications, recentActivities, upcomingChallenges, dailyGoals, weeklyProgress,] = await Promise.all([
            this.getUserInfo(userId),
            this.getContinueLearning(userId),
            this.getQuickStats(userId),
            this.getRecommendations(userId),
            this.getNotifications(userId),
            this.getRecentActivities(userId),
            this.getUpcomingChallenges(userId),
            this.getDailyGoals(userId),
            this.getWeeklyProgress(userId),
        ]);
        return {
            userInfo,
            continueLearning,
            quickStats,
            recommendations,
            notifications,
            recentActivities,
            upcomingChallenges,
            dailyGoals,
            weeklyProgress,
        };
    }
    async getUserInfo(userId) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        const level = Math.floor(user.total_xp / 100);
        const nextLevelXp = (level + 1) * 100;
        return {
            userId: user.user_id,
            username: user.username,
            fullName: user.full_name,
            avatarUrl: user.avatar_url,
            email: user.email,
            totalXp: user.total_xp,
            hintPoints: user.hint_points,
            level,
            nextLevelXp,
            memberSince: user.created_at,
        };
    }
    async getContinueLearning(userId) {
        const latestLesson = await this.lessonProgressRepo
            .createQueryBuilder('ulp')
            .leftJoinAndSelect('ulp.lesson', 'l')
            .leftJoinAndSelect('l.section', 's')
            .leftJoinAndSelect('s.path', 'p')
            .where('ulp.user_id = :userId', { userId })
            .andWhere('ulp.is_completed = false')
            .orderBy('ulp.last_accessed_at', 'DESC')
            .getOne();
        if (!latestLesson) {
            return null;
        }
        const nextExercise = await this.submissionRepo
            .createQueryBuilder('es')
            .leftJoin('es.exercise', 'e')
            .where('e.lesson_id = :lessonId', { lessonId: latestLesson.lesson.lesson_id })
            .andWhere('es.user_id = :userId', { userId })
            .andWhere('es.status != :status', { status: 'accepted' })
            .orderBy('e.display_order', 'ASC')
            .select('e.exercise_id')
            .getRawOne();
        return {
            pathId: latestLesson.lesson.section.path.path_id,
            pathTitle: latestLesson.lesson.section.path.path_name,
            pathDescription: latestLesson.lesson.section.path.description,
            sectionId: latestLesson.lesson.section.section_id,
            sectionName: latestLesson.lesson.section.section_name,
            lessonId: latestLesson.lesson.lesson_id,
            lessonTitle: latestLesson.lesson.lesson_title,
            lessonProgress: latestLesson.completion_percentage,
            completedExercises: latestLesson.completed_exercises,
            totalExercises: latestLesson.total_exercises,
            estimatedMinutes: latestLesson.lesson.estimated_minutes,
            lastAccessedAt: latestLesson.last_accessed_at,
            nextExerciseId: nextExercise?.exercise_id,
        };
    }
    async getQuickStats(userId) {
        const totalLessons = await this.lessonProgressRepo.count({
            where: { user_id: userId, is_completed: true },
        });
        const totalExercises = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .andWhere('es.status = :status', { status: 'accepted' })
            .select('COUNT(DISTINCT es.exercise_id)', 'count')
            .getRawOne();
        const totalQuizzes = await this.userRepo.query(`SELECT COUNT(DISTINCT review_quiz_id) as count 
       FROM review_quiz_attempts 
       WHERE user_id = ? AND status IN ('excellent', 'good', 'passed')`, [userId]);
        const streak = await this.streakRepo.findOne({ where: { user_id: userId } });
        const totalBadges = await this.badgeRepo.count({ where: { user_id: userId } });
        const rank = await this.leaderboardRepo.findOne({
            where: { user_id: userId },
            select: ['rank_position'],
        });
        const weekStart = this.getWeekStart();
        const weeklyXp = await this.weeklyLeaderboardRepo.findOne({
            where: { user_id: userId, week_start_date: weekStart },
            select: ['weekly_xp'],
        });
        const todayXp = await this.xpRepo
            .createQueryBuilder('xp')
            .where('xp.user_id = :userId', { userId })
            .andWhere('DATE(xp.created_at) = CURDATE()')
            .select('SUM(xp.xp_amount)', 'total')
            .getRawOne();
        const submissionStats = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .select('AVG(es.score)', 'avgScore')
            .addSelect('SUM(CASE WHEN es.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
            .addSelect('COUNT(*)', 'total')
            .getRawOne();
        return {
            totalLessonsCompleted: totalLessons,
            totalExercisesCompleted: parseInt(totalExercises.count) || 0,
            totalQuizzesCompleted: parseInt(totalQuizzes[0]?.count) || 0,
            currentStreak: streak?.current_streak_days || 0,
            longestStreak: streak?.longest_streak_days || 0,
            totalBadges,
            globalRank: rank?.rank_position,
            weeklyXp: weeklyXp?.weekly_xp || 0,
            todayXp: parseInt(todayXp?.total) || 0,
            averageScore: parseFloat(submissionStats?.avgScore) || 0,
            completionRate: submissionStats?.total > 0
                ? (submissionStats.accepted / submissionStats.total) * 100
                : 0,
        };
    }
    async getRecommendations(userId) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        const userLevel = Math.floor(user.total_xp / 100);
        const enrolledPaths = await this.pathProgressRepo.find({
            where: { user_id: userId },
            select: ['path_id', 'is_completed'],
        });
        const completedPathIds = enrolledPaths
            .filter((p) => p.is_completed)
            .map((p) => p.path_id);
        const inProgressPathIds = enrolledPaths
            .filter((p) => !p.is_completed)
            .map((p) => p.path_id);
        let recommendedDifficulty;
        if (userLevel < 5) {
            recommendedDifficulty = ['beginner'];
        }
        else if (userLevel < 15) {
            recommendedDifficulty = ['beginner', 'intermediate'];
        }
        else {
            recommendedDifficulty = ['intermediate', 'advanced'];
        }
        const paths = await this.pathRepo
            .createQueryBuilder('lp')
            .where('lp.is_active = true')
            .andWhere('lp.path_id NOT IN (:...completedIds)', {
            completedIds: completedPathIds.length > 0 ? completedPathIds : [0],
        })
            .andWhere('lp.difficulty_level IN (:...difficulties)', {
            difficulties: recommendedDifficulty,
        })
            .limit(3)
            .getMany();
        const recommendations = await Promise.all(paths.map(async (path) => {
            const totalLessons = await this.userRepo.query(`SELECT COUNT(DISTINCT l.lesson_id) as count
           FROM path_sections ps
           JOIN lessons l ON ps.section_id = l.section_id
           WHERE ps.path_id = ?`, [path.path_id]);
            const totalExercises = await this.userRepo.query(`SELECT COUNT(DISTINCT e.exercise_id) as count
           FROM path_sections ps
           JOIN lessons l ON ps.section_id = l.section_id
           JOIN exercises e ON l.lesson_id = e.lesson_id
           WHERE ps.path_id = ?`, [path.path_id]);
            const enrolledUsers = await this.pathProgressRepo.count({
                where: { path_id: path.path_id },
            });
            const avgRating = await this.userRepo.query(`SELECT AVG(rating) as avg FROM course_ratings WHERE path_id = ?`, [path.path_id]);
            let matchScore = 50;
            if (path.difficulty_level === 'beginner' && userLevel < 5)
                matchScore = 90;
            if (path.difficulty_level === 'intermediate' && userLevel >= 5 && userLevel < 15)
                matchScore = 85;
            if (path.difficulty_level === 'advanced' && userLevel >= 15)
                matchScore = 95;
            let reason = 'Phù hợp với trình độ hiện tại';
            if (inProgressPathIds.includes(path.path_id)) {
                reason = 'Bạn đang học khóa này';
                matchScore += 20;
            }
            return {
                pathId: path.path_id,
                pathName: path.path_name,
                description: path.description,
                imageUrl: path.image_url,
                difficultyLevel: path.difficulty_level,
                estimatedHours: path.estimated_hours,
                totalLessons: parseInt(totalLessons[0]?.count) || 0,
                totalExercises: parseInt(totalExercises[0]?.count) || 0,
                enrolledUsers,
                averageRating: parseFloat(avgRating[0]?.avg) || 0,
                reason,
                matchScore: Math.min(matchScore, 100),
            };
        }));
        return recommendations.sort((a, b) => b.matchScore - a.matchScore);
    }
    async getNotifications(userId) {
        const notifications = await this.notificationRepo.find({
            where: { userId, isRead: false },
            order: { createdAt: 'DESC' },
            take: 5,
        });
        return notifications.map((n) => ({
            notificationId: n.notificationId,
            type: n.type,
            title: n.title,
            message: n.message,
            isRead: n.isRead,
            priority: n.priority,
            actionUrl: n.actionUrl,
            metadata: n.metadata,
            createdAt: n.createdAt,
        }));
    }
    async getRecentActivities(userId) {
        const activities = await this.activityRepo.find({
            where: { user_id: userId },
            order: { created_at: 'DESC' },
            take: 10,
        });
        return activities.map((a) => ({
            activityType: a.activity_type,
            description: this.getActivityDescription(a),
            timestamp: a.created_at,
            xpEarned: a.xpEarned,
            relatedId: a.reference_id,
            relatedType: a.reference_type,
        }));
    }
    async getUpcomingChallenges(userId) {
        const challenges = await this.challengeRepo
            .createQueryBuilder('uc')
            .leftJoinAndSelect('uc.challenge', 'c')
            .where('uc.user_id = :userId', { userId })
            .andWhere('uc.status IN (:...statuses)', { statuses: ['not_started', 'in_progress'] })
            .andWhere('c.is_active = true')
            .orderBy('c.valid_to', 'ASC')
            .limit(5)
            .getMany();
        return challenges.map((uc) => {
            const progress = (uc.progress_value / uc.challenge.requirement_value) * 100;
            const now = new Date();
            const deadline = uc.challenge.valid_to;
            const isExpiringSoon = deadline && (deadline.getTime() - now.getTime()) < 86400000 * 3;
            return {
                challengeId: uc.challenge.challenge_id,
                challengeName: uc.challenge.challenge_name,
                challengeType: uc.challenge.challenge_type,
                difficulty: uc.challenge.difficulty,
                progress,
                requirementValue: uc.challenge.requirement_value,
                currentValue: uc.progress_value,
                xpReward: uc.challenge.xp_reward,
                deadline,
                isExpiringSoon,
            };
        });
    }
    async getDailyGoals(userId) {
        const todayXp = await this.xpRepo
            .createQueryBuilder('xp')
            .where('xp.user_id = :userId', { userId })
            .andWhere('DATE(xp.created_at) = CURDATE()')
            .select('SUM(xp.xp_amount)', 'total')
            .getRawOne();
        const todayExercises = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .andWhere('DATE(es.submitted_at) = CURDATE()')
            .andWhere('es.status = :status', { status: 'accepted' })
            .getCount();
        const goals = [
            {
                goalType: 'daily_xp',
                targetValue: 50,
                currentValue: parseInt(todayXp?.total) || 0,
                progress: Math.min(((parseInt(todayXp?.total) || 0) / 50) * 100, 100),
                isCompleted: (parseInt(todayXp?.total) || 0) >= 50,
                xpReward: 10,
            },
            {
                goalType: 'daily_exercises',
                targetValue: 3,
                currentValue: todayExercises,
                progress: Math.min((todayExercises / 3) * 100, 100),
                isCompleted: todayExercises >= 3,
                xpReward: 15,
            },
        ];
        return goals;
    }
    async getWeeklyProgress(userId) {
        const weekStart = this.getWeekStart();
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const dailyData = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(date.getDate() + i);
            const dayXp = await this.xpRepo
                .createQueryBuilder('xp')
                .where('xp.user_id = :userId', { userId })
                .andWhere('DATE(xp.created_at) = :date', { date: date.toISOString().split('T')[0] })
                .select('SUM(xp.xp_amount)', 'total')
                .getRawOne();
            const dayExercises = await this.submissionRepo
                .createQueryBuilder('es')
                .where('es.user_id = :userId', { userId })
                .andWhere('DATE(es.submitted_at) = :date', { date: date.toISOString().split('T')[0] })
                .andWhere('es.status = :status', { status: 'accepted' })
                .getCount();
            dailyData.push({
                date,
                xpEarned: parseInt(dayXp?.total) || 0,
                exercisesCompleted: dayExercises,
                timeSpentMinutes: 0,
            });
        }
        const weeklyXp = dailyData.reduce((sum, d) => sum + d.xpEarned, 0);
        const weeklyRank = await this.weeklyLeaderboardRepo.findOne({
            where: { user_id: userId, week_start_date: weekStart },
            select: ['rank_position'],
        });
        return {
            weekStart,
            weekEnd,
            dailyProgress: dailyData,
            weeklyXp,
            weeklyRank: weeklyRank?.rank_position,
        };
    }
    getWeekStart() {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(now.setDate(diff));
    }
    getActivityDescription(activity) {
        const descriptions = {
            exercise_submit: 'Đã nộp bài tập',
            quiz_complete: 'Hoàn thành quiz',
            lesson_view: 'Đã xem bài học',
            challenge_completed: 'Hoàn thành thử thách',
            badge_earned: 'Nhận huy hiệu mới',
        };
        return descriptions[activity.activityType] || activity.activityType;
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(2, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(3, (0, typeorm_1.InjectRepository)(user_streaks_entity_1.UserStreak)),
    __param(4, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(5, (0, typeorm_1.InjectRepository)(user_badges_entity_1.UserBadge)),
    __param(6, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(7, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __param(8, (0, typeorm_1.InjectRepository)(user_activity_logs_entity_1.UserActivityLog)),
    __param(9, (0, typeorm_1.InjectRepository)(user_challenges_entity_1.UserChallenge)),
    __param(10, (0, typeorm_1.InjectRepository)(xp_transactions_entity_1.XpTransaction)),
    __param(11, (0, typeorm_1.InjectRepository)(global_leaderboard_entity_1.GlobalLeaderboard)),
    __param(12, (0, typeorm_1.InjectRepository)(weekly_leaderboard_entity_1.WeeklyLeaderboard)),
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
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map