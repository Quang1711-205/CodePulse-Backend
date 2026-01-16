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
exports.AdminUsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../entities/user.entity");
const user_path_progress_entity_1 = require("../../entities/user-path-progress.entity");
const exercise_submissions_entity_1 = require("../../entities/exercise-submissions.entity");
const xp_transactions_entity_1 = require("../../entities/xp-transactions.entity");
let AdminUsersService = class AdminUsersService {
    constructor(userRepository, pathProgressRepository, submissionRepository, xpTransactionRepository) {
        this.userRepository = userRepository;
        this.pathProgressRepository = pathProgressRepository;
        this.submissionRepository = submissionRepository;
        this.xpTransactionRepository = xpTransactionRepository;
    }
    async getAllUsers(page, limit, search, role, status) {
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.username = (0, typeorm_2.Like)(`%${search}%`);
        }
        if (role) {
            where.role = role;
        }
        if (status) {
            where.isActive = status === 'active';
        }
        const [users, total] = await this.userRepository.findAndCount({
            where,
            skip,
            take: limit,
            order: { created_at: 'DESC' },
            select: [
                'user_id',
                'username',
                'email',
                'full_name',
                'role',
                'is_active',
                'total_xp',
                'level',
                'current_streak',
                'created_at',
                'last_login',
            ],
        });
        return {
            success: true,
            data: users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getUserDetail(userId) {
        const user = await this.userRepository.findOne({
            where: { user_id: userId },
            select: [
                'user_id',
                'username',
                'email',
                'full_name',
                'avatar_url',
                'role',
                'is_active',
                'total_xp',
                'hint_points',
                'level',
                'current_streak',
                'created_at',
                'last_login',
            ],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const [enrolledCourses, completedExercises, totalSubmissions, totalXpEarned] = await Promise.all([
            this.pathProgressRepository.count({
                where: { user_id: userId },
            }),
            this.submissionRepository.count({
                where: { user_id: userId, status: 'accepted' },
            }),
            this.submissionRepository.count({
                where: { user_id: userId },
            }),
            this.xpTransactionRepository
                .createQueryBuilder('xp')
                .select('SUM(xp.xp_amount)', 'total')
                .where('xp.user_id = :userId', { userId })
                .getRawOne(),
        ]);
        return {
            success: true,
            data: {
                ...user,
                statistics: {
                    enrolledCourses,
                    completedExercises,
                    totalSubmissions,
                    totalXpEarned: parseInt(totalXpEarned?.total || 0),
                    acceptanceRate: totalSubmissions > 0
                        ? ((completedExercises / totalSubmissions) * 100).toFixed(2)
                        : 0,
                },
            },
        };
    }
    async getUserActivity(userId, days) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const submissions = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('DATE(submission.submitted_at)', 'date')
            .addSelect('COUNT(*)', 'count')
            .addSelect('SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)', 'accepted')
            .where('submission.user_id = :userId', { userId })
            .andWhere('submission.submitted_at >= :startDate', { startDate })
            .groupBy('date')
            .orderBy('date', 'ASC')
            .getRawMany();
        const xpTransactions = await this.xpTransactionRepository
            .createQueryBuilder('xp')
            .select('DATE(xp.earned_at)', 'date')
            .addSelect('SUM(xp.xp_amount)', 'totalXp')
            .where('xp.user_id = :userId', { userId })
            .andWhere('xp.earned_at >= :startDate', { startDate })
            .groupBy('date')
            .orderBy('date', 'ASC')
            .getRawMany();
        return {
            success: true,
            data: {
                period: `Last ${days} days`,
                submissions: submissions.map((s) => ({
                    date: s.date,
                    total: parseInt(s.count),
                    accepted: parseInt(s.accepted),
                })),
                xpEarned: xpTransactions.map((xp) => ({
                    date: xp.date,
                    xp: parseInt(xp.totalXp),
                })),
            },
        };
    }
    async getUserProgress(userId) {
        const pathProgress = await this.pathProgressRepository.find({
            where: { user_id: userId },
            relations: ['learningPath'],
            select: {
                progress_id: true,
                completion_percentage: true,
                total_xp_earned: true,
                is_completed: true,
                started_at: true,
                completed_at: true,
                path: {
                    path_id: true,
                    path_name: true,
                    difficulty_level: true,
                },
            },
        });
        return {
            success: true,
            data: pathProgress,
        };
    }
    async updateUser(userId, updateData) {
        const user = await this.userRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const allowedFields = ['full_name', 'email', 'avatar_url'];
        const filteredData = Object.keys(updateData)
            .filter((key) => allowedFields.includes(key))
            .reduce((obj, key) => {
            obj[key] = updateData[key];
            return obj;
        }, {});
        await this.userRepository.update(userId, filteredData);
        return {
            success: true,
            message: 'User updated successfully',
        };
    }
    async updateUserRole(userId, role) {
        const user = await this.userRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.userRepository.update(userId, { role });
        return {
            success: true,
            message: 'User role updated successfully',
        };
    }
    async updateUserStatus(userId, isActive) {
        const user = await this.userRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.userRepository.update(userId, { is_active: isActive });
        return {
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
        };
    }
    async deleteUser(userId) {
        const user = await this.userRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.userRepository.update(userId, { is_active: false });
        return {
            success: true,
            message: 'User deleted successfully',
        };
    }
    async resetUserPassword(userId) {
        const user = await this.userRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const tempPassword = Math.random().toString(36).slice(-8);
        return {
            success: true,
            message: 'Password reset email sent',
            tempPassword,
        };
    }
};
exports.AdminUsersService = AdminUsersService;
exports.AdminUsersService = AdminUsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(2, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(3, (0, typeorm_1.InjectRepository)(xp_transactions_entity_1.XpTransaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminUsersService);
//# sourceMappingURL=admin-users.services.js.map