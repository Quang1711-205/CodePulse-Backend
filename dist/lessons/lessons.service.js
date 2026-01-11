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
exports.LessonsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("../entities/lesson.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const lesson_review_quizzes_entity_1 = require("../entities/lesson-review-quizzes.entity");
let LessonsService = class LessonsService {
    constructor(lessonRepo, sectionRepo, exerciseRepo, lessonProgressRepo, sectionProgressRepo, pathProgressRepo, submissionRepo, quizRepo) {
        this.lessonRepo = lessonRepo;
        this.sectionRepo = sectionRepo;
        this.exerciseRepo = exerciseRepo;
        this.lessonProgressRepo = lessonProgressRepo;
        this.sectionProgressRepo = sectionProgressRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.submissionRepo = submissionRepo;
        this.quizRepo = quizRepo;
    }
    async getLessonsBySection(sectionId, userId) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId, is_active: true },
            relations: ['path'],
        });
        if (!section) {
            throw new common_1.NotFoundException('Section not found');
        }
        const lessons = await this.lessonRepo.find({
            where: { section_id: sectionId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const lessonsWithProgress = await Promise.all(lessons.map(async (lesson) => {
            const progress = await this.lessonProgressRepo.findOne({
                where: { user_id: userId, lesson_id: lesson.lesson_id },
            });
            const totalExercises = await this.exerciseRepo.count({
                where: { lesson_id: lesson.lesson_id, is_active: true },
            });
            const completedExercises = progress?.completed_exercises || 0;
            return {
                lessonId: lesson.lesson_id,
                lessonTitle: lesson.lesson_title,
                estimatedMinutes: lesson.estimated_minutes,
                xpReward: lesson.xp_reward,
                displayOrder: lesson.display_order,
                totalExercises,
                completedExercises,
                progress: progress
                    ? {
                        completionPercentage: Number(progress.completion_percentage),
                        theoryViewed: progress.theory_viewed,
                        quizCompleted: progress.quiz_completed,
                        isCompleted: progress.is_completed,
                        completedAt: progress.completed_at,
                        lastAccessedAt: progress.last_accessed_at,
                    }
                    : null,
            };
        }));
        return {
            success: true,
            data: {
                section: {
                    sectionId: section.section_id,
                    sectionName: section.section_name,
                    description: section.description,
                    pathId: section.path_id,
                    pathName: section.path?.path_name,
                },
                lessons: lessonsWithProgress,
            },
        };
    }
    async getLessonDetail(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
            relations: ['section', 'section.path'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const progress = await this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        const totalExercises = await this.exerciseRepo.count({
            where: { lesson_id: lessonId, is_active: true },
        });
        const quiz = await this.quizRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
        });
        const nextLesson = await this.getNextLesson(lessonId);
        const previousLesson = await this.getPreviousLesson(lessonId);
        return {
            success: true,
            data: {
                lessonId: lesson.lesson_id,
                lessonTitle: lesson.lesson_title,
                estimatedMinutes: lesson.estimated_minutes,
                xpReward: lesson.xp_reward,
                displayOrder: lesson.display_order,
                section: {
                    sectionId: lesson.section.section_id,
                    sectionName: lesson.section.section_name,
                    pathId: lesson.section.path_id,
                    pathName: lesson.section.path?.path_name,
                },
                totalExercises,
                hasQuiz: !!quiz,
                quizInfo: quiz
                    ? {
                        quizId: quiz.review_quiz_id,
                        quizTitle: quiz.quiz_title,
                        timeLimitMinutes: quiz.time_limit_minutes,
                        passingScore: quiz.passing_score,
                        xpReward: quiz.xp_reward,
                    }
                    : null,
                progress: progress
                    ? {
                        completionPercentage: Number(progress.completion_percentage),
                        completedExercises: progress.completed_exercises,
                        totalExercises: progress.total_exercises,
                        theoryViewed: progress.theory_viewed,
                        quizCompleted: progress.quiz_completed,
                        isCompleted: progress.is_completed,
                        startedAt: progress.started_at,
                        completedAt: progress.completed_at,
                        lastAccessedAt: progress.last_accessed_at,
                    }
                    : null,
                navigation: {
                    nextLesson: nextLesson.data,
                    previousLesson: previousLesson.data,
                },
            },
        };
    }
    async getLessonContent(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
            relations: ['section'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        await this.markTheoryViewed(lessonId, userId);
        return {
            success: true,
            data: {
                lessonId: lesson.lesson_id,
                lessonTitle: lesson.lesson_title,
                lessonContent: lesson.lesson_content,
                estimatedMinutes: lesson.estimated_minutes,
                xpReward: lesson.xp_reward,
            },
        };
    }
    async getLessonExercises(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const exercises = await this.exerciseRepo.find({
            where: { lesson_id: lessonId, is_active: true },
            order: { display_order: 'ASC' },
        });
        const exercisesWithStatus = await Promise.all(exercises.map(async (exercise) => {
            const bestSubmission = await this.submissionRepo
                .createQueryBuilder('submission')
                .where('submission.user_id = :userId', { userId })
                .andWhere('submission.exercise_id = :exerciseId', {
                exerciseId: exercise.exercise_id,
            })
                .orderBy('submission.score', 'DESC')
                .addOrderBy('submission.submitted_at', 'DESC')
                .getOne();
            const totalSubmissions = await this.submissionRepo.count({
                where: {
                    user_id: userId,
                    exercise_id: exercise.exercise_id,
                },
            });
            return {
                exerciseId: exercise.exercise_id,
                exerciseTitle: exercise.exercise_title,
                difficulty: exercise.difficulty,
                xpReward: exercise.xp_reward,
                hintCost: exercise.hint_cost,
                maxScore: exercise.max_score,
                displayOrder: exercise.display_order,
                isCompleted: bestSubmission?.status === 'accepted',
                bestScore: bestSubmission?.score || 0,
                bestStatus: bestSubmission?.status || null,
                totalSubmissions,
                lastSubmittedAt: bestSubmission?.submitted_at || null,
            };
        }));
        return {
            success: true,
            data: {
                lessonId: lesson.lesson_id,
                lessonTitle: lesson.lesson_title,
                exercises: exercisesWithStatus,
            },
        };
    }
    async getLessonProgress(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const progress = await this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        if (!progress) {
            return {
                success: true,
                data: {
                    hasStarted: false,
                    completionPercentage: 0,
                    completedExercises: 0,
                    totalExercises: 0,
                    theoryViewed: false,
                    quizCompleted: false,
                    isCompleted: false,
                },
            };
        }
        return {
            success: true,
            data: {
                hasStarted: true,
                completionPercentage: Number(progress.completion_percentage),
                completedExercises: progress.completed_exercises,
                totalExercises: progress.total_exercises,
                theoryViewed: progress.theory_viewed,
                quizCompleted: progress.quiz_completed,
                isCompleted: progress.is_completed,
                startedAt: progress.started_at,
                completedAt: progress.completed_at,
                lastAccessedAt: progress.last_accessed_at,
            },
        };
    }
    async startLesson(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
            relations: ['section'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        let progress = await this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        if (progress) {
            progress.last_accessed_at = new Date();
            await this.lessonProgressRepo.save(progress);
            return {
                success: true,
                message: 'Continuing lesson',
                data: {
                    lessonProgressId: progress.lesson_progress_id,
                    completionPercentage: Number(progress.completion_percentage),
                },
            };
        }
        const totalExercises = await this.exerciseRepo.count({
            where: { lesson_id: lessonId, is_active: true },
        });
        progress = this.lessonProgressRepo.create({
            user_id: userId,
            lesson_id: lessonId,
            completed_exercises: 0,
            total_exercises: totalExercises,
            completion_percentage: 0,
            theory_viewed: false,
            quiz_completed: false,
            is_completed: false,
        });
        await this.lessonProgressRepo.save(progress);
        await this.updateSectionProgress(lesson.section_id, userId);
        return {
            success: true,
            message: 'Started lesson successfully',
            data: {
                lessonProgressId: progress.lesson_progress_id,
                completionPercentage: 0,
            },
        };
    }
    async markTheoryViewed(lessonId, userId) {
        let progress = await this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        if (!progress) {
            const lesson = await this.lessonRepo.findOne({
                where: { lesson_id: lessonId, is_active: true },
            });
            if (!lesson) {
                throw new common_1.NotFoundException('Lesson not found');
            }
            const totalExercises = await this.exerciseRepo.count({
                where: { lesson_id: lessonId, is_active: true },
            });
            progress = this.lessonProgressRepo.create({
                user_id: userId,
                lesson_id: lessonId,
                completed_exercises: 0,
                total_exercises: totalExercises,
                completion_percentage: 0,
                theory_viewed: true,
                quiz_completed: false,
                is_completed: false,
            });
        }
        else {
            progress.theory_viewed = true;
            progress.last_accessed_at = new Date();
        }
        await this.lessonProgressRepo.save(progress);
        await this.updateLessonProgress(lessonId, userId);
        return {
            success: true,
            message: 'Theory marked as viewed',
        };
    }
    async getNextLesson(lessonId) {
        const currentLesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        if (!currentLesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const nextLesson = await this.lessonRepo
            .createQueryBuilder('lesson')
            .where('lesson.section_id = :sectionId', {
            sectionId: currentLesson.section_id,
        })
            .andWhere('lesson.is_active = :isActive', { isActive: true })
            .andWhere('lesson.display_order > :currentOrder', {
            currentOrder: currentLesson.display_order,
        })
            .orderBy('lesson.display_order', 'ASC')
            .getOne();
        if (!nextLesson) {
            return {
                success: true,
                data: null,
            };
        }
        return {
            success: true,
            data: {
                lessonId: nextLesson.lesson_id,
                lessonTitle: nextLesson.lesson_title,
                displayOrder: nextLesson.display_order,
            },
        };
    }
    async getPreviousLesson(lessonId) {
        const currentLesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        if (!currentLesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const previousLesson = await this.lessonRepo
            .createQueryBuilder('lesson')
            .where('lesson.section_id = :sectionId', {
            sectionId: currentLesson.section_id,
        })
            .andWhere('lesson.is_active = :isActive', { isActive: true })
            .andWhere('lesson.display_order < :currentOrder', {
            currentOrder: currentLesson.display_order,
        })
            .orderBy('lesson.display_order', 'DESC')
            .getOne();
        if (!previousLesson) {
            return {
                success: true,
                data: null,
            };
        }
        return {
            success: true,
            data: {
                lessonId: previousLesson.lesson_id,
                lessonTitle: previousLesson.lesson_title,
                displayOrder: previousLesson.display_order,
            },
        };
    }
    async updateLessonProgress(lessonId, userId) {
        const progress = await this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        if (!progress)
            return;
        const lesson = await this.lessonRepo.findOne({
            where: { lesson_id: lessonId },
        });
        const hasQuiz = await this.quizRepo.findOne({
            where: { lesson_id: lessonId, is_active: true },
        });
        let completionPercentage = 0;
        const weights = {
            theory: 20,
            exercises: hasQuiz ? 60 : 80,
            quiz: hasQuiz ? 20 : 0,
        };
        if (progress.theory_viewed) {
            completionPercentage += weights.theory;
        }
        if (progress.total_exercises > 0) {
            const exercisePercentage = (progress.completed_exercises / progress.total_exercises) * weights.exercises;
            completionPercentage += exercisePercentage;
        }
        else {
            completionPercentage += weights.exercises;
        }
        if (progress.quiz_completed) {
            completionPercentage += weights.quiz;
        }
        else if (!hasQuiz) {
            completionPercentage += weights.quiz;
        }
        progress.completion_percentage = completionPercentage;
        progress.is_completed = completionPercentage >= 100;
        if (progress.is_completed && !progress.completed_at) {
            progress.completed_at = new Date();
        }
        await this.lessonProgressRepo.save(progress);
        await this.updateSectionProgress(lesson.section_id, userId);
    }
    async updateSectionProgress(sectionId, userId) {
        const section = await this.sectionRepo.findOne({
            where: { section_id: sectionId },
        });
        if (!section)
            return;
        const lessons = await this.lessonRepo.find({
            where: { section_id: sectionId, is_active: true },
        });
        if (lessons.length === 0)
            return;
        const lessonsProgress = await Promise.all(lessons.map((lesson) => this.lessonProgressRepo.findOne({
            where: { user_id: userId, lesson_id: lesson.lesson_id },
        })));
        const totalCompletion = lessonsProgress.reduce((sum, progress) => {
            return sum + (progress ? Number(progress.completion_percentage) : 0);
        }, 0);
        const sectionCompletionPercentage = totalCompletion / lessons.length;
        let sectionProgress = await this.sectionProgressRepo.findOne({
            where: { user_id: userId, section_id: sectionId },
        });
        if (!sectionProgress) {
            sectionProgress = this.sectionProgressRepo.create({
                user_id: userId,
                section_id: sectionId,
                completion_percentage: sectionCompletionPercentage,
                is_completed: sectionCompletionPercentage >= 100,
            });
        }
        else {
            sectionProgress.completion_percentage = sectionCompletionPercentage;
            sectionProgress.is_completed = sectionCompletionPercentage >= 100;
            if (sectionProgress.is_completed && !sectionProgress.completed_at) {
                sectionProgress.completed_at = new Date();
            }
        }
        await this.sectionProgressRepo.save(sectionProgress);
        await this.updatePathProgress(section.path_id, userId);
    }
    async updatePathProgress(pathId, userId) {
        const sections = await this.sectionRepo.find({
            where: { path_id: pathId, is_active: true },
        });
        if (sections.length === 0)
            return;
        const sectionsProgress = await Promise.all(sections.map((section) => this.sectionProgressRepo.findOne({
            where: { user_id: userId, section_id: section.section_id },
        })));
        const totalCompletion = sectionsProgress.reduce((sum, progress) => {
            return sum + (progress ? Number(progress.completion_percentage) : 0);
        }, 0);
        const pathCompletionPercentage = totalCompletion / sections.length;
        let pathProgress = await this.pathProgressRepo.findOne({
            where: { user_id: userId, path_id: pathId },
        });
        if (!pathProgress) {
            pathProgress = this.pathProgressRepo.create({
                user_id: userId,
                path_id: pathId,
                completion_percentage: pathCompletionPercentage,
                total_xp_earned: 0,
                is_completed: pathCompletionPercentage >= 100,
            });
        }
        else {
            pathProgress.completion_percentage = pathCompletionPercentage;
            pathProgress.is_completed = pathCompletionPercentage >= 100;
            if (pathProgress.is_completed && !pathProgress.completed_at) {
                pathProgress.completed_at = new Date();
            }
        }
        await this.pathProgressRepo.save(pathProgress);
    }
};
exports.LessonsService = LessonsService;
exports.LessonsService = LessonsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(2, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(3, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(4, (0, typeorm_1.InjectRepository)(user_section_progress_entity_1.UserSectionProgress)),
    __param(5, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(6, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(7, (0, typeorm_1.InjectRepository)(lesson_review_quizzes_entity_1.LessonReviewQuiz)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], LessonsService);
//# sourceMappingURL=lessons.service.js.map