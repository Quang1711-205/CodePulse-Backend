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
exports.AdminExercisesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const exercise_entity_1 = require("../../entities/exercise.entity");
const exercise_submissions_entity_1 = require("../../entities/exercise-submissions.entity");
const lesson_entity_1 = require("../../entities/lesson.entity");
let AdminExercisesService = class AdminExercisesService {
    constructor(exerciseRepository, submissionRepository, lessonRepository) {
        this.exerciseRepository = exerciseRepository;
        this.submissionRepository = submissionRepository;
        this.lessonRepository = lessonRepository;
    }
    async getAllExercises(page, limit, difficulty, lessonId) {
        const skip = (page - 1) * limit;
        const where = { is_active: true };
        if (difficulty) {
            where.difficulty = difficulty;
        }
        if (lessonId) {
            where.lesson_id = lessonId;
        }
        const [exercises, total] = await this.exerciseRepository.findAndCount({
            where,
            skip,
            take: limit,
            order: { created_at: 'DESC' },
            relations: ['lesson', 'lesson.section', 'lesson.section.path'],
        });
        const exercisesWithStats = await Promise.all(exercises.map(async (exercise) => {
            const [totalSubmissions, acceptedSubmissions] = await Promise.all([
                this.submissionRepository.count({
                    where: { exercise_id: exercise.exercise_id },
                }),
                this.submissionRepository.count({
                    where: { exercise_id: exercise.exercise_id, status: 'accepted' },
                }),
            ]);
            return {
                exerciseId: exercise.exercise_id,
                exerciseTitle: exercise.exercise_title,
                difficulty: exercise.difficulty,
                xpReward: exercise.xp_reward,
                maxScore: exercise.max_score,
                lessonTitle: exercise.lesson?.lesson_title,
                sectionName: exercise.lesson?.section?.section_name,
                pathName: exercise.lesson?.section?.path?.path_name,
                totalSubmissions,
                acceptedSubmissions,
                successRate: totalSubmissions > 0
                    ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2)
                    : 0,
            };
        }));
        return {
            success: true,
            data: exercisesWithStats,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getExerciseDetail(exerciseId) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId },
            relations: ['lesson', 'lesson.section', 'lesson.section.path', 'steps'],
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
        }
        return {
            success: true,
            data: exercise,
        };
    }
    async getExerciseStatistics(exerciseId) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
        }
        const [totalSubmissions, uniqueUsers, acceptedSubmissions, averageScore, averageAttempts,] = await Promise.all([
            this.submissionRepository.count({
                where: { exercise_id: exerciseId },
            }),
            this.submissionRepository
                .createQueryBuilder('submission')
                .select('COUNT(DISTINCT submission.user_id)', 'count')
                .where('submission.exercise_id = :exerciseId', { exerciseId })
                .getRawOne(),
            this.submissionRepository.count({
                where: { exercise_id: exerciseId, status: 'accepted' },
            }),
            this.submissionRepository
                .createQueryBuilder('submission')
                .select('AVG(submission.score)', 'avg')
                .where('submission.exercise_id = :exerciseId', { exerciseId })
                .getRawOne(),
            this.submissionRepository
                .createQueryBuilder('submission')
                .select('COUNT(*) / COUNT(DISTINCT submission.user_id)', 'avg')
                .where('submission.exercise_id = :exerciseId', { exerciseId })
                .getRawOne(),
        ]);
        const statusDistribution = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('submission.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .where('submission.exercise_id = :exerciseId', { exerciseId })
            .groupBy('submission.status')
            .getRawMany();
        const gradeDistribution = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('submission.performance_grade', 'grade')
            .addSelect('COUNT(*)', 'count')
            .where('submission.exercise_id = :exerciseId', { exerciseId })
            .andWhere('submission.performance_grade IS NOT NULL')
            .groupBy('submission.performance_grade')
            .getRawMany();
        return {
            success: true,
            data: {
                overview: {
                    totalSubmissions,
                    uniqueUsers: parseInt(uniqueUsers?.count || 0),
                    acceptedSubmissions,
                    successRate: totalSubmissions > 0
                        ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2)
                        : 0,
                },
                performance: {
                    averageScore: parseFloat(averageScore?.avg || 0).toFixed(2),
                    averageAttempts: parseFloat(averageAttempts?.avg || 0).toFixed(2),
                },
                distributions: {
                    byStatus: statusDistribution.map((s) => ({
                        status: s.status,
                        count: parseInt(s.count),
                    })),
                    byGrade: gradeDistribution.map((g) => ({
                        grade: g.grade,
                        count: parseInt(g.count),
                    })),
                },
            },
        };
    }
    async getExerciseSubmissions(exerciseId, page, limit) {
        const skip = (page - 1) * limit;
        const [submissions, total] = await this.submissionRepository.findAndCount({
            where: { exercise_id: exerciseId },
            skip,
            take: limit,
            relations: ['user'],
            order: { submitted_at: 'DESC' },
        });
        return {
            success: true,
            data: submissions.map((submission) => ({
                submissionId: submission.submission_id,
                userId: submission.user_id,
                username: submission.user?.username,
                status: submission.status,
                score: submission.score,
                performanceGrade: submission.performance_grade,
                executionTimeMs: submission.execution_time_ms,
                memoryUsedMb: submission.memory_used_mb,
                testCasesPassed: submission.test_cases_passed,
                totalTestCases: submission.total_test_cases,
                submittedAt: submission.submitted_at,
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async createExercise(exerciseData) {
        const newExercise = this.exerciseRepository.create({
            exercise_title: exerciseData.exerciseTitle,
            problem_description: exerciseData.problemDescription,
            difficulty: exerciseData.difficulty,
            lesson_id: exerciseData.lessonId,
            xp_reward: exerciseData.xpReward,
            max_score: exerciseData.maxScore,
            initial_code: exerciseData.initialCode,
            is_active: true,
        });
        await this.exerciseRepository.save(newExercise);
        return {
            success: true,
            message: 'Exercise created successfully',
            data: newExercise,
        };
    }
    async updateExercise(exerciseId, exerciseData) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
        }
        await this.exerciseRepository.update(exerciseId, exerciseData);
        return {
            success: true,
            message: 'Exercise updated successfully',
        };
    }
    async updateExerciseStatus(exerciseId, isActive) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
        }
        await this.exerciseRepository.update(exerciseId, { is_active: isActive });
        return {
            success: true,
            message: `Exercise ${isActive ? 'activated' : 'deactivated'} successfully`,
        };
    }
    async deleteExercise(exerciseId) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
        }
        await this.exerciseRepository.update(exerciseId, { is_active: false });
        return {
            success: true,
            message: 'Exercise deleted successfully',
        };
    }
    async getUserSubmittedExercises(userId, page, limit) {
        const skip = (page - 1) * limit;
        const submittedExercises = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('submission.exercise_id', 'exerciseId')
            .addSelect('MAX(submission.submitted_at)', 'lastSubmittedAt')
            .addSelect('COUNT(*)', 'totalAttempts')
            .addSelect('SUM(CASE WHEN submission.status = :status THEN 1 ELSE 0 END)', 'acceptedCount')
            .addSelect('MAX(submission.score)', 'bestScore')
            .addSelect('MAX(submission.performance_grade)', 'bestGrade')
            .where('submission.user_id = :userId', { userId })
            .setParameter('status', 'accepted')
            .groupBy('submission.exercise_id')
            .orderBy('lastSubmittedAt', 'DESC')
            .limit(limit)
            .offset(skip)
            .getRawMany();
        const total = await this.submissionRepository
            .createQueryBuilder('submission')
            .select('COUNT(DISTINCT submission.exercise_id)', 'count')
            .where('submission.user_id = :userId', { userId })
            .getRawOne();
        const exerciseIds = submittedExercises.map((s) => s.exerciseId);
        if (exerciseIds.length === 0) {
            return {
                success: true,
                data: [],
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0,
                },
            };
        }
        const exercises = await this.exerciseRepository.find({
            where: exerciseIds.map((id) => ({ exercise_id: id })),
            relations: ['lesson', 'lesson.section', 'lesson.section.path'],
        });
        const exerciseMap = new Map(exercises.map((ex) => [ex.exercise_id, ex]));
        const result = submittedExercises.map((sub) => {
            const exercise = exerciseMap.get(sub.exerciseId);
            return {
                exerciseId: sub.exerciseId,
                exerciseTitle: exercise?.exercise_title,
                difficulty: exercise?.difficulty,
                lessonTitle: exercise?.lesson?.lesson_title,
                sectionName: exercise?.lesson?.section?.section_name,
                pathName: exercise?.lesson?.section?.path?.path_name,
                totalAttempts: parseInt(sub.totalAttempts),
                acceptedCount: parseInt(sub.acceptedCount),
                bestScore: sub.bestScore,
                bestGrade: sub.bestGrade,
                lastSubmittedAt: sub.lastSubmittedAt,
                isCompleted: parseInt(sub.acceptedCount) > 0,
            };
        });
        return {
            success: true,
            data: result,
            pagination: {
                page,
                limit,
                total: parseInt(total?.count || 0),
                totalPages: Math.ceil(parseInt(total?.count || 0) / limit),
            },
        };
    }
    async getUserExerciseSubmissions(userId, exerciseId, page, limit) {
        const skip = (page - 1) * limit;
        const [submissions, total] = await this.submissionRepository.findAndCount({
            where: {
                user_id: userId,
                exercise_id: exerciseId,
            },
            skip,
            take: limit,
            order: { submitted_at: 'DESC' },
        });
        return {
            success: true,
            data: submissions.map((submission) => ({
                submissionId: submission.submission_id,
                status: submission.status,
                score: submission.score,
                performanceGrade: submission.performance_grade,
                executionTimeMs: submission.execution_time_ms,
                memoryUsedMb: submission.memory_used_mb,
                testCasesPassed: submission.test_cases_passed,
                totalTestCases: submission.total_test_cases,
                language: submission.language,
                submittedCode: submission.submitted_code,
                aiFeedback: submission.ai_feedback,
                submittedAt: submission.submitted_at,
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getSubmissionDetail(submissionId) {
        const submission = await this.submissionRepository.findOne({
            where: { submission_id: submissionId },
            relations: ['user', 'exercise', 'exercise.lesson', 'test_results'],
        });
        if (!submission) {
            throw new common_1.NotFoundException('Submission not found');
        }
        return {
            success: true,
            data: {
                submissionId: submission.submission_id,
                userId: submission.user_id,
                username: submission.user?.username,
                exerciseId: submission.exercise_id,
                exerciseTitle: submission.exercise?.exercise_title,
                lessonTitle: submission.exercise?.lesson?.lesson_title,
                status: submission.status,
                score: submission.score,
                performanceGrade: submission.performance_grade,
                executionTimeMs: submission.execution_time_ms,
                memoryUsedMb: submission.memory_used_mb,
                testCasesPassed: submission.test_cases_passed,
                totalTestCases: submission.total_test_cases,
                language: submission.language,
                submittedCode: submission.submitted_code,
                aiFeedback: submission.ai_feedback,
                submittedAt: submission.submitted_at,
                testResults: submission.test_results,
            },
        };
    }
};
exports.AdminExercisesService = AdminExercisesService;
exports.AdminExercisesService = AdminExercisesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(1, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(2, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminExercisesService);
//# sourceMappingURL=admin-exercises.service.js.map