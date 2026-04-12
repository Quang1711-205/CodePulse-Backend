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
var UserProgressService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserProgressService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_entity_1 = require("../entities/user.entity");
let UserProgressService = UserProgressService_1 = class UserProgressService {
    constructor(pathRepository, sectionRepository, lessonRepository, exerciseRepository, userPathProgressRepository, userSectionProgressRepository, userLessonProgressRepository, submissionRepository, userRepository, dataSource) {
        this.pathRepository = pathRepository;
        this.sectionRepository = sectionRepository;
        this.lessonRepository = lessonRepository;
        this.exerciseRepository = exerciseRepository;
        this.userPathProgressRepository = userPathProgressRepository;
        this.userSectionProgressRepository = userSectionProgressRepository;
        this.userLessonProgressRepository = userLessonProgressRepository;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(UserProgressService_1.name);
    }
    async getAllCoursesWithProgress(userId) {
        const paths = await this.pathRepository.find({
            where: { is_active: true },
            relations: ['sections', 'sections.lessons'],
            order: { display_order: 'ASC' },
        });
        const coursesWithProgress = await Promise.all(paths.map(async (path) => {
            const userProgress = await this.userPathProgressRepository.findOne({
                where: { user_id: userId, path_id: path.path_id },
            });
            const totalSections = path.sections.filter(s => s.is_active).length;
            const totalLessons = path.sections.reduce((sum, section) => sum + section.lessons.filter(l => l.is_active).length, 0);
            const completedLessons = await this.userLessonProgressRepository.count({
                where: {
                    user_id: userId,
                    is_completed: true,
                    lesson: {
                        section: {
                            path_id: path.path_id
                        }
                    }
                }
            });
            const progressPercentage = totalLessons > 0
                ? Math.round((completedLessons / totalLessons) * 100)
                : 0;
            const totalStudents = await this.userPathProgressRepository.count({
                where: { path_id: path.path_id }
            });
            return {
                path_id: path.path_id,
                path_name: path.path_name,
                description: path.description,
                imageUrl: path.image_url,
                difficulty_level: path.difficulty_level,
                estimated_hours: path.estimated_hours,
                total_sections: totalSections,
                total_lessons: totalLessons,
                total_students: totalStudents,
                average_rating: 4.6,
                progress_percentage: progressPercentage,
                is_enrolled: !!userProgress,
                completed_lessons: completedLessons,
                total_lessons_in_path: totalLessons,
            };
        }));
        return coursesWithProgress;
    }
    async getCourseDetailWithProgress(userId, pathId) {
        const path = await this.pathRepository.findOne({
            where: { path_id: pathId, is_active: true },
            relations: ['sections', 'sections.lessons', 'sections.lessons.exercises'],
        });
        if (!path) {
            throw new common_1.NotFoundException('Khóa học không tồn tại');
        }
        const userPathProgress = await this.userPathProgressRepository.findOne({
            where: { user_id: userId, path_id: pathId },
        });
        const lessonProgresses = await this.userLessonProgressRepository.find({
            where: {
                user_id: userId,
                lesson: {
                    section: {
                        path_id: pathId
                    }
                }
            },
            relations: ['lesson']
        });
        const lessonProgressMap = new Map(lessonProgresses.map(lp => [lp.lesson_id, lp]));
        const sectionProgresses = await this.userSectionProgressRepository.find({
            where: {
                user_id: userId,
                section: {
                    path_id: pathId
                }
            },
            relations: ['section']
        });
        const sectionProgressMap = new Map(sectionProgresses.map(sp => [sp.section_id, sp]));
        const sections = await Promise.all(path.sections
            .filter(section => section.is_active)
            .sort((a, b) => a.display_order - b.display_order)
            .map(async (section) => {
            const sectionProgress = sectionProgressMap.get(section.section_id);
            const lessons = await Promise.all(section.lessons
                .filter(lesson => lesson.is_active)
                .sort((a, b) => a.display_order - b.display_order)
                .map(async (lesson) => {
                const lessonProgress = lessonProgressMap.get(lesson.lesson_id);
                const totalExercises = lesson.exercises.filter(e => e.is_active).length;
                const completedExercises = lessonProgress?.completed_exercises || 0;
                return {
                    lesson_id: lesson.lesson_id,
                    lesson_title: lesson.lesson_title,
                    estimated_minutes: lesson.estimated_minutes,
                    display_order: lesson.display_order,
                    language: 'python',
                    total_exercises: totalExercises,
                    is_completed: lessonProgress?.is_completed || false,
                    completion_percentage: lessonProgress?.completion_percentage || 0,
                    completed_exercises: completedExercises,
                };
            }));
            const totalLessons = lessons.length;
            const completedLessons = lessons.filter(l => l.is_completed).length;
            const completionPercentage = totalLessons > 0
                ? Math.round((completedLessons / totalLessons) * 100)
                : 0;
            return {
                section_id: section.section_id,
                section_name: section.section_name,
                description: section.description,
                display_order: section.display_order,
                total_lessons: totalLessons,
                completed_lessons: completedLessons,
                completion_percentage: completionPercentage,
                is_completed: sectionProgress?.is_completed || false,
                lessons,
            };
        }));
        const totalSections = sections.length;
        const completedSections = sections.filter(s => s.is_completed).length;
        const overallCompletion = userPathProgress?.completion_percentage || 0;
        return {
            path_id: path.path_id,
            path_name: path.path_name,
            description: path.description,
            difficulty_level: path.difficulty_level,
            estimated_hours: path.estimated_hours,
            total_sections: totalSections,
            completed_sections: completedSections,
            overall_completion_percentage: overallCompletion,
            is_enrolled: !!userPathProgress,
            started_at: userPathProgress?.started_at,
            completed_at: userPathProgress?.completed_at,
            sections,
        };
    }
    async getLessonDetailWithProgress(userId, lessonId) {
        const lesson = await this.lessonRepository.findOne({
            where: { lesson_id: lessonId, is_active: true },
            relations: ['section', 'section.path', 'exercises'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Bài học không tồn tại');
        }
        const lessonProgress = await this.userLessonProgressRepository.findOne({
            where: { user_id: userId, lesson_id: lessonId },
        });
        const submissions = await this.submissionRepository.find({
            where: {
                user_id: userId,
                exercise: {
                    lesson_id: lessonId
                }
            },
            relations: ['exercise']
        });
        const exerciseSubmissionMap = new Map();
        submissions.forEach(sub => {
            const list = exerciseSubmissionMap.get(sub.exercise_id) || [];
            list.push(sub);
            exerciseSubmissionMap.set(sub.exercise_id, list);
        });
        const exercises = lesson.exercises
            .filter(ex => ex.is_active)
            .sort((a, b) => a.display_order - b.display_order)
            .map(exercise => {
            const subs = exerciseSubmissionMap.get(exercise.exercise_id) || [];
            const acceptedSubs = subs.filter(s => s.status === 'accepted');
            const isCompleted = acceptedSubs.length > 0;
            const bestScore = subs.length > 0
                ? Math.max(...subs.map(s => s.score))
                : 0;
            let bestSubmission = null;
            if (subs.length > 0) {
                bestSubmission = subs.reduce((best, current) => {
                    return current.score > best.score ? current : best;
                }, subs[0]);
            }
            let status = 'not_started';
            if (isCompleted)
                status = 'completed';
            else if (subs.length > 0)
                status = 'in_progress';
            return {
                exercise_id: exercise.exercise_id,
                exercise_title: exercise.exercise_title,
                difficulty: exercise.difficulty,
                display_order: exercise.display_order,
                xp_reward: exercise.xp_reward,
                max_score: exercise.max_score,
                is_completed: isCompleted,
                best_score: bestScore,
                total_attempts: subs.length,
                status,
                best_submission: bestSubmission ? {
                    submission_id: bestSubmission.submission_id,
                    submitted_code: bestSubmission.submitted_code,
                    language: bestSubmission.language,
                    status: bestSubmission.status,
                    score: bestSubmission.score,
                    performance_grade: bestSubmission.performance_grade,
                    execution_time_ms: bestSubmission.execution_time_ms,
                    memory_used_mb: bestSubmission.memory_used_mb,
                    test_cases_passed: bestSubmission.test_cases_passed,
                    total_test_cases: bestSubmission.total_test_cases,
                    ai_feedback: bestSubmission.ai_feedback,
                    submitted_at: bestSubmission.submitted_at,
                } : null,
            };
        });
        const allLessonsInSection = await this.lessonRepository.find({
            where: {
                section_id: lesson.section_id,
                is_active: true
            },
            order: { display_order: 'ASC' },
        });
        const currentIndex = allLessonsInSection.findIndex(l => l.lesson_id === lessonId);
        const previousLesson = currentIndex > 0 ? allLessonsInSection[currentIndex - 1] : null;
        const nextLesson = currentIndex < allLessonsInSection.length - 1
            ? allLessonsInSection[currentIndex + 1]
            : null;
        return {
            lesson_id: lesson.lesson_id,
            lesson_title: lesson.lesson_title,
            lesson_content: lesson.lesson_content,
            estimated_minutes: lesson.estimated_minutes,
            section_id: lesson.section_id,
            section_name: lesson.section.section_name,
            path_id: lesson.section.path_id,
            path_name: lesson.section.path.path_name,
            theory_viewed: lessonProgress?.theory_viewed || false,
            quiz_completed: lessonProgress?.quiz_completed || false,
            is_completed: lessonProgress?.is_completed || false,
            completion_percentage: lessonProgress?.completion_percentage || 0,
            completed_exercises: lessonProgress?.completed_exercises || 0,
            total_exercises: exercises.length,
            exercises,
            next_lesson: nextLesson ? {
                lesson_id: nextLesson.lesson_id,
                lesson_title: nextLesson.lesson_title,
            } : null,
            previous_lesson: previousLesson ? {
                lesson_id: previousLesson.lesson_id,
                lesson_title: previousLesson.lesson_title,
            } : null,
        };
    }
    async startLesson(userId, dto) {
        const lesson = await this.lessonRepository.findOne({
            where: { lesson_id: dto.lesson_id, is_active: true },
            relations: ['section', 'section.path'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Bài học không tồn tại');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            let lessonProgress = await queryRunner.manager.findOne(user_lesson_progress_entity_1.UserLessonProgress, {
                where: { user_id: userId, lesson_id: dto.lesson_id },
            });
            if (!lessonProgress) {
                const totalExercises = await queryRunner.manager.count(exercise_entity_1.Exercise, {
                    where: { lesson_id: dto.lesson_id, is_active: true },
                });
                lessonProgress = queryRunner.manager.create(user_lesson_progress_entity_1.UserLessonProgress, {
                    user_id: userId,
                    lesson_id: dto.lesson_id,
                    total_exercises: totalExercises,
                    started_at: new Date(),
                });
            }
            lessonProgress.last_accessed_at = new Date();
            await queryRunner.manager.save(lessonProgress);
            let sectionProgress = await queryRunner.manager.findOne(user_section_progress_entity_1.UserSectionProgress, {
                where: { user_id: userId, section_id: lesson.section_id },
            });
            if (!sectionProgress) {
                sectionProgress = queryRunner.manager.create(user_section_progress_entity_1.UserSectionProgress, {
                    user_id: userId,
                    section_id: lesson.section_id,
                    started_at: new Date(),
                });
                await queryRunner.manager.save(sectionProgress);
            }
            let pathProgress = await queryRunner.manager.findOne(user_path_progress_entity_1.UserPathProgress, {
                where: { user_id: userId, path_id: lesson.section.path_id },
            });
            if (!pathProgress) {
                pathProgress = queryRunner.manager.create(user_path_progress_entity_1.UserPathProgress, {
                    user_id: userId,
                    path_id: lesson.section.path_id,
                    started_at: new Date(),
                });
            }
            pathProgress.last_accessed = new Date();
            await queryRunner.manager.save(pathProgress);
            await queryRunner.commitTransaction();
            return {
                success: true,
                message: 'Bắt đầu học bài thành công'
            };
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async updateLessonProgress(userId, dto) {
        const lessonProgress = await this.userLessonProgressRepository.findOne({
            where: { user_id: userId, lesson_id: dto.lesson_id },
            relations: ['lesson', 'lesson.section'],
        });
        if (!lessonProgress) {
            throw new Error('Chưa bắt đầu học bài này');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            if (dto.theory_viewed !== undefined) {
                lessonProgress.theory_viewed = dto.theory_viewed;
            }
            if (dto.quiz_completed !== undefined) {
                lessonProgress.quiz_completed = dto.quiz_completed;
            }
            lessonProgress.last_accessed_at = new Date();
            let progress = 0;
            if (lessonProgress.theory_viewed) {
                progress += 20;
            }
            if (lessonProgress.quiz_completed) {
                progress += 20;
            }
            if (lessonProgress.total_exercises > 0) {
                progress +=
                    (lessonProgress.completed_exercises / lessonProgress.total_exercises) * 60;
            }
            lessonProgress.completion_percentage = Math.min(100, Math.round(progress));
            const allExercisesCompleted = lessonProgress.completed_exercises >= lessonProgress.total_exercises &&
                lessonProgress.total_exercises > 0;
            if (allExercisesCompleted &&
                lessonProgress.theory_viewed &&
                lessonProgress.quiz_completed) {
                lessonProgress.is_completed = true;
                lessonProgress.completion_percentage = 100;
                lessonProgress.completed_at = new Date();
            }
            await queryRunner.manager.save(lessonProgress);
            await this.updateSectionProgress(userId, lessonProgress.lesson.section_id, queryRunner);
            await this.updatePathProgress(userId, lessonProgress.lesson.section.path_id, queryRunner);
            await queryRunner.commitTransaction();
            return {
                success: true,
                message: 'Cập nhật tiến độ thành công',
            };
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async updateSectionProgress(userId, sectionId, queryRunner) {
        const sectionProgress = await queryRunner.manager.findOne(user_section_progress_entity_1.UserSectionProgress, {
            where: { user_id: userId, section_id: sectionId },
        });
        if (!sectionProgress)
            return;
        const completedLessons = await queryRunner.manager.count(user_lesson_progress_entity_1.UserLessonProgress, {
            where: {
                user_id: userId,
                is_completed: true,
                lesson: { section_id: sectionId }
            }
        });
        const totalLessons = await queryRunner.manager.count(lesson_entity_1.Lesson, {
            where: { section_id: sectionId, is_active: true }
        });
        sectionProgress.completion_percentage = totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0;
        if (completedLessons >= totalLessons && totalLessons > 0) {
            sectionProgress.is_completed = true;
            sectionProgress.completed_at = new Date();
        }
        await queryRunner.manager.save(sectionProgress);
    }
    async updatePathProgress(userId, pathId, queryRunner) {
        const pathProgress = await queryRunner.manager.findOne('user_path_progress', {
            where: { user_id: userId, path_id: pathId },
        });
        if (!pathProgress)
            return;
        const totalLessons = await queryRunner.manager
            .createQueryBuilder('lessons', 'lesson')
            .innerJoin('lesson.section', 'section')
            .where('section.path_id = :pathId', { pathId })
            .andWhere('lesson.is_active = :active', { active: true })
            .getCount();
        const completedLessons = await queryRunner.manager
            .createQueryBuilder(user_lesson_progress_entity_1.UserLessonProgress, 'ulp')
            .innerJoin('ulp.lesson', 'lesson')
            .innerJoin('lesson.section', 'section')
            .where('ulp.user_id = :userId', { userId })
            .andWhere('section.path_id = :pathId', { pathId })
            .andWhere('ulp.is_completed = :completed', { completed: true })
            .getCount();
        pathProgress.completion_percentage =
            totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
        if (completedLessons >= totalLessons && totalLessons > 0) {
            pathProgress.is_completed = true;
            pathProgress.completed_at = new Date();
        }
        pathProgress.last_accessed = new Date();
        await queryRunner.manager.save(pathProgress);
    }
    async updateLessonProgressAfterSubmit(userId, lessonId, exerciseId, isAccepted) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            let lessonProgress = await queryRunner.manager.findOne(user_lesson_progress_entity_1.UserLessonProgress, {
                where: { user_id: userId, lesson_id: lessonId },
                relations: ['lesson', 'lesson.section'],
            });
            if (!lessonProgress) {
                const totalExercises = await queryRunner.manager.count(exercise_entity_1.Exercise, {
                    where: { lesson_id: lessonId, is_active: true },
                });
                lessonProgress = queryRunner.manager.create(user_lesson_progress_entity_1.UserLessonProgress, {
                    user_id: userId,
                    lesson_id: lessonId,
                    total_exercises: totalExercises,
                    started_at: new Date(),
                });
            }
            const completedExercises = await queryRunner.manager
                .createQueryBuilder(exercise_submissions_entity_1.ExerciseSubmission, 'sub')
                .select('COUNT(DISTINCT sub.exercise_id)', 'count')
                .where('sub.user_id = :userId', { userId })
                .andWhere('sub.status = :status', { status: 'accepted' })
                .andWhere('sub.exercise_id IN (SELECT exercise_id FROM exercises WHERE lesson_id = :lessonId)', { lessonId })
                .getRawOne();
            const completedCount = parseInt(completedExercises.count) || 0;
            lessonProgress.completed_exercises = completedCount;
            lessonProgress.last_accessed_at = new Date();
            const totalExercises = lessonProgress.total_exercises;
            let progress = 0;
            if (lessonProgress.theory_viewed) {
                progress += 20;
            }
            if (lessonProgress.quiz_completed) {
                progress += 20;
            }
            if (totalExercises > 0) {
                progress += (completedCount / totalExercises) * 60;
            }
            lessonProgress.completion_percentage = Math.min(100, Math.round(progress));
            const allExercisesCompleted = completedCount >= totalExercises && totalExercises > 0;
            if (allExercisesCompleted &&
                lessonProgress.theory_viewed &&
                lessonProgress.quiz_completed &&
                !lessonProgress.is_completed) {
                lessonProgress.is_completed = true;
                lessonProgress.completion_percentage = 100;
                lessonProgress.completed_at = new Date();
                this.logger.log(`✅ Lesson ${lessonId} completed by user ${userId}`);
            }
            await queryRunner.manager.save(lessonProgress);
            if (lessonProgress.lesson?.section_id) {
                await this.updateSectionProgress(userId, lessonProgress.lesson.section_id, queryRunner);
            }
            if (lessonProgress.lesson?.section?.path_id) {
                await this.updatePathProgress(userId, lessonProgress.lesson.section.path_id, queryRunner);
            }
            await queryRunner.commitTransaction();
            this.logger.log(`Progress updated: User ${userId}, Lesson ${lessonId} - ${completedCount}/${totalExercises} exercises (${lessonProgress.completion_percentage}%)`);
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            this.logger.error(`Failed to update lesson progress: ${error.message}`);
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.UserProgressService = UserProgressService;
exports.UserProgressService = UserProgressService = UserProgressService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(1, (0, typeorm_1.InjectRepository)(path_sections_entity_1.PathSection)),
    __param(2, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(4, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(5, (0, typeorm_1.InjectRepository)(user_section_progress_entity_1.UserSectionProgress)),
    __param(6, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(7, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(8, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], UserProgressService);
//# sourceMappingURL=user-progress.service.js.map