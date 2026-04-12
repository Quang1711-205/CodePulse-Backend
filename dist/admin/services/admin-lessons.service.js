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
exports.AdminLessonsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("../../entities/lesson.entity");
const path_sections_entity_1 = require("../../entities/path-sections.entity");
const exercise_entity_1 = require("../../entities/exercise.entity");
let AdminLessonsService = class AdminLessonsService {
    constructor(lessonRepo, sectionRepo, exerciseRepo) {
        this.lessonRepo = lessonRepo;
        this.sectionRepo = sectionRepo;
        this.exerciseRepo = exerciseRepo;
    }
    async createLesson(dto) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: dto.sectionId, is_active: true },
        });
        if (!section) {
            throw new common_1.NotFoundException(`Không tìm thấy section với ID ${dto.sectionId}`);
        }
        let displayOrder = dto.displayOrder;
        if (!displayOrder) {
            const maxOrder = await this.lessonRepo
                .createQueryBuilder('lesson')
                .select('MAX(lesson.display_order)', 'max')
                .where('lesson.section_id = :sectionId', { sectionId: dto.sectionId })
                .getRawOne();
            displayOrder = (maxOrder.max || 0) + 1;
        }
        const lesson = this.lessonRepo.create({
            section_id: dto.sectionId,
            lesson_title: dto.lessonTitle,
            lesson_content: dto.lessonContent,
            estimated_minutes: dto.estimatedMinutes || 15,
            xp_reward: dto.xpReward || 10,
            display_order: displayOrder,
            is_active: true,
        });
        await this.lessonRepo.save(lesson);
        return {
            success: true,
            message: 'Tạo bài học thành công',
            data: lesson,
        };
    }
    async getAllLessons(sectionId, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const where = { is_active: true };
        if (sectionId) {
            where.section_id = sectionId;
        }
        const [lessons, total] = await this.lessonRepo.findAndCount({
            where,
            skip,
            take: limit,
            order: { display_order: 'ASC', created_at: 'DESC' },
            relations: ['section', 'section.path'],
        });
        const lessonsWithStats = await Promise.all(lessons.map(async (lesson) => {
            const exercisesCount = await this.exerciseRepo.count({
                where: { lesson_id: lesson.lesson_id, is_active: true },
            });
            return {
                lesson_id: lesson.lesson_id,
                lesson_title: lesson.lesson_title,
                lesson_content: lesson.lesson_content?.substring(0, 200) + '...',
                estimated_minutes: lesson.estimated_minutes,
                xp_reward: lesson.xp_reward,
                display_order: lesson.display_order,
                is_active: lesson.is_active,
                section: lesson.section ? {
                    section_id: lesson.section.section_id,
                    section_name: lesson.section.section_name,
                    path_name: lesson.section.path?.path_name,
                } : null,
                exercises_count: exercisesCount,
                created_at: lesson.created_at,
            };
        }));
        return {
            success: true,
            data: lessonsWithStats,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getLessonById(lessonId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
            relations: ['section', 'section.path'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
        }
        const exercises = await this.exerciseRepo.find({
            where: { lesson_id: lessonId, is_active: true },
            order: { display_order: 'ASC' },
            select: [
                'exercise_id',
                'exercise_title',
                'difficulty',
                'xp_reward',
                'display_order',
                'is_active',
            ],
        });
        return {
            success: true,
            data: {
                ...lesson,
                exercises,
                exercises_count: exercises.length,
            },
        };
    }
    async updateLesson(lessonId, dto) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
        }
        const updateData = {};
        if (dto.lessonTitle !== undefined)
            updateData.lesson_title = dto.lessonTitle;
        if (dto.lessonContent !== undefined)
            updateData.lesson_content = dto.lessonContent;
        if (dto.estimatedMinutes !== undefined)
            updateData.estimated_minutes = dto.estimatedMinutes;
        if (dto.xpReward !== undefined)
            updateData.xp_reward = dto.xpReward;
        if (dto.displayOrder !== undefined)
            updateData.display_order = dto.displayOrder;
        if (dto.isActive !== undefined)
            updateData.is_active = dto.isActive;
        await this.lessonRepo.update(lessonId, updateData);
        const updatedLesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        return {
            success: true,
            message: 'Cập nhật bài học thành công',
            data: updatedLesson,
        };
    }
    async deleteLesson(lessonId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
        }
        const exercisesCount = await this.exerciseRepo.count({
            where: { lesson_id: lessonId, is_active: true },
        });
        if (exercisesCount > 0) {
            throw new common_1.BadRequestException(`Không thể xóa bài học vì có ${exercisesCount} bài tập. Vui lòng xóa hoặc chuyển các bài tập trước.`);
        }
        await this.lessonRepo.update(lessonId, { is_active: false });
        return {
            success: true,
            message: 'Xóa bài học thành công',
        };
    }
    async updateLessonOrder(lessonId, newOrder) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
        }
        await this.lessonRepo.update(lessonId, { display_order: newOrder });
        return {
            success: true,
            message: 'Cập nhật thứ tự thành công',
        };
    }
    async getLessonsBySection(sectionId) {
        const lessons = await this.lessonRepo.find({
            where: { section_id: sectionId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const lessonsWithExercises = await Promise.all(lessons.map(async (lesson) => {
            const exercises = await this.exerciseRepo.find({
                where: { lesson_id: lesson.lesson_id, is_active: true },
                order: { display_order: 'ASC' },
                select: ['exercise_id', 'exercise_title', 'difficulty', 'xp_reward'],
            });
            return {
                ...lesson,
                exercises,
                exercises_count: exercises.length,
            };
        }));
        return {
            success: true,
            data: lessonsWithExercises,
        };
    }
    async searchLessons(keyword, limit = 20) {
        const lessons = await this.lessonRepo
            .createQueryBuilder('lesson')
            .leftJoinAndSelect('lesson.section', 'section')
            .where('lesson.lesson_title LIKE :keyword', { keyword: `%${keyword}%` })
            .orWhere('lesson.lesson_content LIKE :keyword', { keyword: `%${keyword}%` })
            .andWhere('lesson.is_active = :isActive', { isActive: true })
            .orderBy('lesson.created_at', 'DESC')
            .take(limit)
            .getMany();
        return {
            success: true,
            data: lessons.map(lesson => ({
                lesson_id: lesson.lesson_id,
                lesson_title: lesson.lesson_title,
                section_name: lesson.section?.section_name,
                estimated_minutes: lesson.estimated_minutes,
                xp_reward: lesson.xp_reward,
            })),
        };
    }
};
exports.AdminLessonsService = AdminLessonsService;
exports.AdminLessonsService = AdminLessonsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(2, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminLessonsService);
//# sourceMappingURL=admin-lessons.service.js.map