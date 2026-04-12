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
exports.AdminCoursesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const learning_path_entity_1 = require("../../entities/learning-path.entity");
const path_sections_entity_1 = require("../../entities/path-sections.entity");
const lesson_entity_1 = require("../../entities/lesson.entity");
const user_path_progress_entity_1 = require("../../entities/user-path-progress.entity");
let AdminCoursesService = class AdminCoursesService {
    constructor(learningPathRepository, pathSectionRepository, lessonRepository, pathProgressRepository) {
        this.learningPathRepository = learningPathRepository;
        this.pathSectionRepository = pathSectionRepository;
        this.lessonRepository = lessonRepository;
        this.pathProgressRepository = pathProgressRepository;
    }
    async getAllCourses(page, limit, difficulty, status) {
        const skip = (page - 1) * limit;
        const where = {};
        if (difficulty) {
            where.difficulty_level = difficulty;
        }
        if (status) {
            where.is_active = status === 'active';
        }
        const [courses, total] = await this.learningPathRepository.findAndCount({
            where,
            skip,
            take: limit,
            order: { created_at: 'DESC' },
        });
        const coursesWithStats = await Promise.all(courses.map(async (course) => {
            const [totalSections, totalLessons, enrolledUsers, completedUsers] = await Promise.all([
                this.pathSectionRepository.count({
                    where: { path_id: course.path_id, is_active: true },
                }),
                this.lessonRepository
                    .createQueryBuilder('lesson')
                    .innerJoin('lesson.section', 'section')
                    .where('section.path_id = :pathId', { pathId: course.path_id })
                    .andWhere('lesson.is_active = :isActive', { isActive: true })
                    .getCount(),
                this.pathProgressRepository.count({
                    where: { path_id: course.path_id },
                }),
                this.pathProgressRepository.count({
                    where: { path_id: course.path_id, is_completed: true },
                }),
            ]);
            return {
                pathId: course.path_id,
                pathName: course.path_name,
                description: course.description,
                difficultyLevel: course.difficulty_level,
                estimatedHours: course.estimated_hours,
                isActive: course.is_active,
                totalSections,
                totalLessons,
                enrolledUsers,
                completedUsers,
                completionRate: enrolledUsers > 0 ? ((completedUsers / enrolledUsers) * 100).toFixed(2) : 0,
                createdAt: course.created_at,
            };
        }));
        return {
            success: true,
            data: coursesWithStats,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getCourseDetail(pathId) {
        const course = await this.learningPathRepository.findOne({
            where: { path_id: pathId },
        });
        if (!course)
            throw new common_1.NotFoundException('Course not found');
        const sections = await this.pathSectionRepository.find({
            where: { path_id: pathId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const sectionsWithLessons = await Promise.all(sections.map(async (section) => {
            const lessons = await this.lessonRepository.find({
                where: { section_id: section.section_id, is_active: true },
                order: { display_order: 'ASC' },
            });
            return { ...section, lessons };
        }));
        const [enrolledUsers, completedUsers, totalLessons] = await Promise.all([
            this.pathProgressRepository.count({ where: { path_id: pathId } }),
            this.pathProgressRepository.count({ where: { path_id: pathId, is_completed: true } }),
            this.lessonRepository
                .createQueryBuilder('lesson')
                .innerJoin('lesson.section', 'section')
                .where('section.path_id = :pathId', { pathId })
                .andWhere('lesson.is_active = :isActive', { isActive: true })
                .getCount(),
        ]);
        return {
            success: true,
            data: {
                pathId: course.path_id,
                pathName: course.path_name,
                description: course.description,
                difficultyLevel: course.difficulty_level,
                estimatedHours: course.estimated_hours,
                isActive: course.is_active,
                createdAt: course.created_at,
                totalSections: sections.length,
                totalLessons,
                enrolledUsers,
                completedUsers,
                completionRate: enrolledUsers > 0
                    ? ((completedUsers / enrolledUsers) * 100).toFixed(2)
                    : 0,
                sections: sectionsWithLessons,
            },
        };
    }
    async getCourseStatistics(pathId) {
        const course = await this.learningPathRepository.findOne({
            where: { path_id: pathId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        const [enrolledUsers, completedUsers, inProgressUsers, averageCompletion] = await Promise.all([
            this.pathProgressRepository.count({
                where: { path_id: pathId },
            }),
            this.pathProgressRepository.count({
                where: { path_id: pathId, is_completed: true },
            }),
            this.pathProgressRepository.count({
                where: { path_id: pathId, is_completed: false },
            }),
            this.pathProgressRepository
                .createQueryBuilder('progress')
                .select('AVG(progress.completion_percentage)', 'avg')
                .where('progress.path_id = :pathId', { pathId })
                .getRawOne(),
        ]);
        const completionDistribution = await this.pathProgressRepository
            .createQueryBuilder('progress')
            .select("CASE " +
            "WHEN completion_percentage < 25 THEN '0-25%' " +
            "WHEN completion_percentage < 50 THEN '25-50%' " +
            "WHEN completion_percentage < 75 THEN '50-75%' " +
            "ELSE '75-100%' END", 'range_label')
            .addSelect('COUNT(*)', 'count')
            .where('progress.path_id = :pathId', { pathId })
            .groupBy('range_label')
            .getRawMany();
        return {
            success: true,
            data: {
                enrollment: {
                    total: enrolledUsers,
                    completed: completedUsers,
                    inProgress: inProgressUsers,
                    dropoutRate: enrolledUsers > 0
                        ? (((enrolledUsers - completedUsers - inProgressUsers) / enrolledUsers) * 100).toFixed(2)
                        : 0,
                },
                performance: {
                    averageCompletion: parseFloat(averageCompletion?.avg || 0).toFixed(2),
                    completionRate: enrolledUsers > 0 ? ((completedUsers / enrolledUsers) * 100).toFixed(2) : 0,
                },
                distribution: completionDistribution.map((d) => ({
                    range: d.range,
                    count: parseInt(d.count),
                })),
            },
        };
    }
    async getCourseStudents(pathId, page, limit) {
        const skip = (page - 1) * limit;
        const [students, total] = await this.pathProgressRepository
            .createQueryBuilder('progress')
            .innerJoinAndSelect('progress.user', 'user')
            .where('progress.path_id = :pathId', { pathId })
            .orderBy('progress.started_at', 'DESC')
            .skip(skip).take(limit)
            .getManyAndCount();
        return {
            success: true,
            data: students.map((progress) => ({
                userId: progress.user.user_id,
                username: progress.user.username,
                fullName: progress.user.full_name,
                completionPercentage: progress.completion_percentage,
                totalXpEarned: progress.total_xp_earned,
                isCompleted: progress.is_completed,
                startedAt: progress.started_at,
                completedAt: progress.completed_at,
                lastAccessedAt: progress.last_accessed,
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async createCourse(courseData) {
        const newCourse = this.learningPathRepository.create({
            path_name: courseData.pathName,
            description: courseData.description,
            difficulty_level: courseData.difficultyLevel,
            estimated_hours: courseData.estimatedHours,
            is_active: true,
        });
        await this.learningPathRepository.save(newCourse);
        return {
            success: true,
            message: 'Course created successfully',
            data: newCourse,
        };
    }
    async updateCourse(pathId, courseData) {
        const course = await this.learningPathRepository.findOne({
            where: { path_id: pathId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        await this.learningPathRepository.update(pathId, courseData);
        return {
            success: true,
            message: 'Course updated successfully',
        };
    }
    async updateCourseStatus(pathId, isActive) {
        const course = await this.learningPathRepository.findOne({
            where: { path_id: pathId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        await this.learningPathRepository.update(pathId, { is_active: isActive });
        return {
            success: true,
            message: `Course ${isActive ? 'activated' : 'deactivated'} successfully`,
        };
    }
    async deleteCourse(pathId) {
        const course = await this.learningPathRepository.findOne({
            where: { path_id: pathId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        await this.learningPathRepository.update(pathId, { is_active: false });
        return {
            success: true,
            message: 'Course deleted successfully',
        };
    }
};
exports.AdminCoursesService = AdminCoursesService;
exports.AdminCoursesService = AdminCoursesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(1, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(2, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(3, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminCoursesService);
//# sourceMappingURL=admin-courses.service.js.map