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
exports.GoalsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_goal_entity_1 = require("../entities/user-goal.entity");
let GoalsService = class GoalsService {
    constructor(goalRepo) {
        this.goalRepo = goalRepo;
    }
    async createDefaultDailyGoals(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const defaultGoals = [
            {
                userId,
                goalType: 'daily',
                targetType: 'xp',
                targetValue: 50,
                startDate: today,
                endDate: tomorrow,
            },
            {
                userId,
                goalType: 'daily',
                targetType: 'exercises',
                targetValue: 3,
                startDate: today,
                endDate: tomorrow,
            },
            {
                userId,
                goalType: 'daily',
                targetType: 'lessons',
                targetValue: 1,
                startDate: today,
                endDate: tomorrow,
            },
        ];
        const existingGoals = await this.goalRepo.count({
            where: {
                userId,
                startDate: today,
                isActive: true,
            },
        });
        if (existingGoals === 0) {
            await this.goalRepo.save(defaultGoals);
        }
    }
    async getActiveGoals(userId) {
        const now = new Date();
        const goals = await this.goalRepo.find({
            where: {
                userId,
                isActive: true,
                startDate: (0, typeorm_2.LessThanOrEqual)(now),
                endDate: (0, typeorm_2.MoreThanOrEqual)(now),
            },
            order: { goalType: 'ASC', createdAt: 'ASC' },
        });
        return goals.map((goal) => this.mapToResponseDto(goal));
    }
    async createGoal(userId, dto) {
        const startDate = dto.startDate || new Date();
        let endDate = dto.endDate;
        if (!endDate) {
            endDate = new Date(startDate);
            if (dto.goalType === 'daily') {
                endDate.setDate(endDate.getDate() + 1);
            }
            else if (dto.goalType === 'weekly') {
                endDate.setDate(endDate.getDate() + 7);
            }
            else if (dto.goalType === 'monthly') {
                endDate.setMonth(endDate.getMonth() + 1);
            }
        }
        const goal = this.goalRepo.create({
            userId,
            goalType: dto.goalType,
            targetType: dto.targetType,
            targetValue: dto.targetValue,
            startDate,
            endDate,
        });
        return this.goalRepo.save(goal);
    }
    async updateGoalProgress(userId, targetType, increment = 1) {
        const now = new Date();
        const goals = await this.goalRepo.find({
            where: {
                userId,
                targetType,
                isActive: true,
                isCompleted: false,
                startDate: (0, typeorm_2.LessThanOrEqual)(now),
                endDate: (0, typeorm_2.MoreThanOrEqual)(now),
            },
        });
        for (const goal of goals) {
            goal.currentValue += increment;
            if (goal.currentValue >= goal.targetValue) {
                goal.isCompleted = true;
                goal.completedAt = new Date();
            }
            await this.goalRepo.save(goal);
        }
    }
    async deactivateExpiredGoals(userId) {
        const now = new Date();
        await this.goalRepo
            .createQueryBuilder()
            .update()
            .set({ isActive: false })
            .where('user_id = :userId', { userId })
            .andWhere('end_date < :now', { now })
            .andWhere('is_active = true')
            .execute();
    }
    async getGoalStatistics(userId) {
        const totalGoals = await this.goalRepo.count({ where: { userId } });
        const completedGoals = await this.goalRepo.count({
            where: { userId, isCompleted: true },
        });
        const dailyCompletionRate = await this.goalRepo
            .createQueryBuilder('g')
            .where('g.user_id = :userId', { userId })
            .andWhere('g.goal_type = :type', { type: 'daily' })
            .select('AVG(CASE WHEN g.is_completed THEN 100 ELSE 0 END)', 'rate')
            .getRawOne();
        return {
            totalGoals,
            completedGoals,
            completionRate: totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0,
            dailyCompletionRate: parseFloat(dailyCompletionRate?.rate) || 0,
        };
    }
    mapToResponseDto(goal) {
        const progress = Math.min((goal.currentValue / goal.targetValue) * 100, 100);
        const now = new Date();
        const daysRemaining = Math.ceil((goal.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const isExpiringSoon = daysRemaining <= 1 && !goal.isCompleted;
        return {
            goalId: goal.goalId,
            goalType: goal.goalType,
            targetType: goal.targetType,
            targetValue: goal.targetValue,
            currentValue: goal.currentValue,
            progress,
            isCompleted: goal.isCompleted,
            isExpiringSoon,
            daysRemaining: Math.max(daysRemaining, 0),
            startDate: goal.startDate,
            endDate: goal.endDate,
            completedAt: goal.completedAt,
        };
    }
};
exports.GoalsService = GoalsService;
exports.GoalsService = GoalsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_goal_entity_1.UserGoal)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], GoalsService);
//# sourceMappingURL=goals.service.js.map