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
exports.AdminSectionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const path_sections_entity_1 = require("../../entities/path-sections.entity");
const learning_path_entity_1 = require("../../entities/learning-path.entity");
const lesson_entity_1 = require("../../entities/lesson.entity");
let AdminSectionsService = class AdminSectionsService {
    constructor(sectionRepo, pathRepo, lessonRepo) {
        this.sectionRepo = sectionRepo;
        this.pathRepo = pathRepo;
        this.lessonRepo = lessonRepo;
    }
    async createSection(dto) {
        const path = await this.pathRepo.findOne({
            where: { path_id: dto.pathId, is_active: true },
        });
        if (!path) {
            throw new common_1.NotFoundException(`Không tìm thấy lộ trình với ID ${dto.pathId}`);
        }
        let displayOrder = dto.displayOrder;
        if (!displayOrder) {
            const maxOrder = await this.sectionRepo
                .createQueryBuilder('section')
                .select('MAX(section.display_order)', 'max')
                .where('section.path_id = :pathId', { pathId: dto.pathId })
                .getRawOne();
            displayOrder = (maxOrder.max || 0) + 1;
        }
        const section = this.sectionRepo.create({
            path_id: dto.pathId,
            section_name: dto.sectionName,
            description: dto.description,
            display_order: displayOrder,
            is_active: true,
        });
        await this.sectionRepo.save(section);
        return {
            success: true,
            message: 'Tạo section thành công',
            data: section,
        };
    }
    async getAllSections(pathId, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const where = { is_active: true };
        if (pathId) {
            where.path_id = parseInt(pathId, 10);
        }
        const [sections, total] = await this.sectionRepo.findAndCount({
            where,
            skip,
            take: limit,
            order: { display_order: 'ASC', created_at: 'DESC' },
            relations: ['path'],
        });
        const sectionsWithStats = await Promise.all(sections.map(async (section) => {
            const lessonsCount = await this.lessonRepo.count({
                where: { section_id: section.section_id, is_active: true },
            });
            return {
                section_id: section.section_id,
                section_name: section.section_name,
                description: section.description,
                display_order: section.display_order,
                is_active: section.is_active,
                path: section.path ? {
                    path_id: section.path.path_id,
                    path_name: section.path.path_name,
                } : null,
                lessons_count: lessonsCount,
                created_at: section.created_at,
            };
        }));
        return {
            success: true,
            data: sectionsWithStats,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getSectionById(sectionId) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
            relations: ['path'],
        });
        if (!section) {
            throw new common_1.NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
        }
        const lessons = await this.lessonRepo.find({
            where: { section_id: sectionId, is_active: true },
            order: { display_order: 'ASC' },
        });
        return {
            success: true,
            data: {
                ...section,
                lessons,
                lessons_count: lessons.length,
            },
        };
    }
    async updateSection(sectionId, dto) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
        });
        if (!section) {
            throw new common_1.NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
        }
        const updateData = {};
        if (dto.sectionName !== undefined)
            updateData.section_name = dto.sectionName;
        if (dto.description !== undefined)
            updateData.description = dto.description;
        if (dto.displayOrder !== undefined)
            updateData.display_order = dto.displayOrder;
        if (dto.isActive !== undefined)
            updateData.is_active = dto.isActive;
        await this.sectionRepo.update(sectionId, updateData);
        const updatedSection = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
        });
        return {
            success: true,
            message: 'Cập nhật section thành công',
            data: updatedSection,
        };
    }
    async deleteSection(sectionId) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
        });
        if (!section) {
            throw new common_1.NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
        }
        const lessonsCount = await this.lessonRepo.count({
            where: { section_id: sectionId, is_active: true },
        });
        if (lessonsCount > 0) {
            throw new common_1.BadRequestException(`Không thể xóa section vì có ${lessonsCount} bài học. Vui lòng xóa hoặc chuyển các bài học trước.`);
        }
        await this.sectionRepo.update(sectionId, { is_active: false });
        return {
            success: true,
            message: 'Xóa section thành công',
        };
    }
    async updateSectionOrder(sectionId, newOrder) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
        });
        if (!section) {
            throw new common_1.NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
        }
        await this.sectionRepo.update(sectionId, { display_order: newOrder });
        return {
            success: true,
            message: 'Cập nhật thứ tự thành công',
        };
    }
    async getSectionsByCourse(pathId) {
        const sections = await this.sectionRepo.find({
            where: { path_id: pathId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const sectionsWithLessons = await Promise.all(sections.map(async (section) => {
            const lessons = await this.lessonRepo.find({
                where: { section_id: section.section_id, is_active: true },
                order: { display_order: 'ASC' },
                select: ['lesson_id', 'lesson_title', 'display_order', 'estimated_minutes', 'xp_reward'],
            });
            return {
                ...section,
                lessons,
                lessons_count: lessons.length,
            };
        }));
        return {
            success: true,
            data: sectionsWithLessons,
        };
    }
};
exports.AdminSectionsService = AdminSectionsService;
exports.AdminSectionsService = AdminSectionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(1, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(2, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminSectionsService);
//# sourceMappingURL=admin-sections.service.js.map