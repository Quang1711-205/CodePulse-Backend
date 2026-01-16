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
exports.LearningPathsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
let LearningPathsService = class LearningPathsService {
    constructor(pathRepo, sectionRepo, pathProgressRepo, sectionProgressRepo, lessonRepo) {
        this.pathRepo = pathRepo;
        this.sectionRepo = sectionRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.sectionProgressRepo = sectionProgressRepo;
        this.lessonRepo = lessonRepo;
    }
    async getAllPaths(difficulty, sort) {
        const query = this.pathRepo
            .createQueryBuilder('path')
            .where('path.is_active = :isActive', { isActive: true })
            .leftJoinAndSelect('path.sections', 'section')
            .leftJoinAndSelect('path.ratings', 'rating');
        if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
            query.andWhere('path.difficulty_level = :difficulty', { difficulty });
        }
        if (sort === 'newest') {
            query.orderBy('path.created_at', 'DESC');
        }
        else if (sort === 'rating') {
            query.orderBy('AVG(rating.rating)', 'DESC');
        }
        else {
            query.orderBy('path.display_order', 'ASC');
        }
        const paths = await query.getMany();
        const pathsWithStats = await Promise.all(paths.map(async (path) => {
            const totalSections = await this.sectionRepo.count({
                where: { path_id: path.path_id, is_active: true },
            });
            const totalLessons = await this.lessonRepo
                .createQueryBuilder('lesson')
                .innerJoin('lesson.section', 'section')
                .where('section.path_id = :pathId', { pathId: path.path_id })
                .andWhere('lesson.is_active = :isActive', { isActive: true })
                .getCount();
            const totalStudents = await this.pathProgressRepo.count({
                where: { path_id: path.path_id },
            });
            const avgRating = path.ratings.length
                ? path.ratings.reduce((sum, r) => sum + Number(r.rating), 0) / path.ratings.length
                : 0;
            return {
                pathId: path.path_id,
                pathName: path.path_name,
                description: path.description,
                imageUrl: path.image_url,
                difficultyLevel: path.difficulty_level,
                estimatedHours: path.estimated_hours,
                totalSections,
                totalLessons,
                totalStudents,
                rating: Number(avgRating.toFixed(1)),
                createdAt: path.created_at,
            };
        }));
        return {
            success: true,
            data: pathsWithStats,
        };
    }
    async getPathDetail(pathId) {
        const path = await this.pathRepo.findOne({
            where: { path_id: pathId, is_active: true },
            relations: ['ratings'],
        });
        if (!path) {
            throw new common_1.NotFoundException('Learning path not found');
        }
        const totalSections = await this.sectionRepo.count({
            where: { path_id: pathId, is_active: true },
        });
        const totalStudents = await this.pathProgressRepo.count({
            where: { path_id: pathId },
        });
        const avgRating = path.ratings.length
            ? path.ratings.reduce((sum, r) => sum + Number(r.rating), 0) / path.ratings.length
            : 0;
        return {
            success: true,
            data: {
                pathId: path.path_id,
                pathName: path.path_name,
                description: path.description,
                imageUrl: path.image_url,
                difficultyLevel: path.difficulty_level,
                estimatedHours: path.estimated_hours,
                totalSections,
                totalStudents,
                rating: Number(avgRating.toFixed(1)),
                totalReviews: path.ratings.length,
                createdAt: path.created_at,
            },
        };
    }
    async getPathSections(pathId, userId) {
        const path = await this.pathRepo.findOne({
            where: { path_id: pathId, is_active: true },
        });
        if (!path) {
            throw new common_1.NotFoundException('Learning path not found');
        }
        const sections = await this.sectionRepo.find({
            where: { path_id: pathId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const sectionsWithProgress = await Promise.all(sections.map(async (section) => {
            const progress = await this.sectionProgressRepo.findOne({
                where: { user_id: userId, section_id: section.section_id },
            });
            const totalLessons = await this.lessonRepo.count({
                where: { section_id: section.section_id, is_active: true },
            });
            return {
                sectionId: section.section_id,
                sectionName: section.section_name,
                description: section.description,
                displayOrder: section.display_order,
                totalLessons,
                progress: progress
                    ? {
                        completionPercentage: Number(progress.completion_percentage),
                        isCompleted: progress.is_completed,
                        completedAt: progress.completed_at,
                    }
                    : null,
            };
        }));
        return {
            success: true,
            data: {
                pathId: path.path_id,
                pathName: path.path_name,
                sections: sectionsWithProgress,
            },
        };
    }
    async getPathProgress(pathId, userId) {
        const progress = await this.pathProgressRepo.findOne({
            where: { user_id: userId, path_id: pathId },
        });
        if (!progress) {
            return {
                success: true,
                data: {
                    hasStarted: false,
                    completionPercentage: 0,
                    totalXpEarned: 0,
                    isCompleted: false,
                },
            };
        }
        return {
            success: true,
            data: {
                hasStarted: true,
                completionPercentage: Number(progress.completion_percentage),
                totalXpEarned: progress.total_xp_earned,
                isCompleted: progress.is_completed,
                startedAt: progress.started_at,
                lastAccessed: progress.last_accessed,
                completedAt: progress.completed_at,
            },
        };
    }
    async startPath(pathId, userId) {
        const path = await this.pathRepo.findOne({
            where: { path_id: pathId, is_active: true },
        });
        if (!path) {
            throw new common_1.NotFoundException('Learning path not found');
        }
        let progress = await this.pathProgressRepo.findOne({
            where: { user_id: userId, path_id: pathId },
        });
        if (progress) {
            progress.last_accessed = new Date();
            await this.pathProgressRepo.save(progress);
            return {
                success: true,
                message: 'Continuing learning path',
                data: {
                    progressId: progress.progress_id,
                    completionPercentage: Number(progress.completion_percentage),
                },
            };
        }
        progress = this.pathProgressRepo.create({
            user_id: userId,
            path_id: pathId,
            completion_percentage: 0,
            total_xp_earned: 0,
            is_completed: false,
        });
        await this.pathProgressRepo.save(progress);
        return {
            success: true,
            message: 'Started learning path successfully',
            data: {
                progressId: progress.progress_id,
                completionPercentage: 0,
            },
        };
    }
};
exports.LearningPathsService = LearningPathsService;
exports.LearningPathsService = LearningPathsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(1, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(2, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(3, (0, typeorm_1.InjectRepository)(user_section_progress_entity_1.UserSectionProgress)),
    __param(4, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], LearningPathsService);
//# sourceMappingURL=learning-paths.service.js.map