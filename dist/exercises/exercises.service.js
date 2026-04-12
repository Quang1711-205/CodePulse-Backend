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
exports.ExercisesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const exercise_entity_1 = require("../entities/exercise.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_entity_1 = require("../entities/user.entity");
const exercise_steps_entity_1 = require("../entities/exercise-steps.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const xp_transactions_entity_1 = require("../entities/xp-transactions.entity");
const ai_service_1 = require("./ai.service");
const user_progress_service_1 = require("../user-progress/user-progress.service");
const notifications_service_1 = require("../notifications/notifications.service");
let ExercisesService = class ExercisesService {
    constructor(exerciseRepository, submissionRepository, userRepository, stepRepository, lessonProgressRepository, xpTransactionRepository, geminiAIService, dataSource, userProgressService, notificationService) {
        this.exerciseRepository = exerciseRepository;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.stepRepository = stepRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.xpTransactionRepository = xpTransactionRepository;
        this.geminiAIService = geminiAIService;
        this.dataSource = dataSource;
        this.userProgressService = userProgressService;
        this.notificationService = notificationService;
    }
    async getExerciseDetail(exerciseId, userId) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId, is_active: true },
            relations: ['lesson', 'lesson.section', 'steps'],
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Bài tập không tồn tại');
        }
        const steps = exercise.steps
            .filter(step => step.is_active)
            .sort((a, b) => a.step_number - b.step_number)
            .map(step => ({
            step_id: step.step_id,
            step_number: step.step_number,
            step_description: step.step_description,
            hint_text: step.hint_text || null,
        }));
        const submissions = await this.submissionRepository.find({
            where: {
                user_id: userId,
                exercise_id: exerciseId
            },
            order: { score: 'DESC' },
        });
        const isCompleted = submissions.some(s => s.status === 'accepted');
        const bestScore = submissions.length > 0 ? submissions[0].score : 0;
        const totalAttempts = submissions.length;
        return {
            exercise_id: exercise.exercise_id,
            exercise_title: exercise.exercise_title,
            problem_description: exercise.problem_description,
            input_format: exercise.input_format,
            output_format: exercise.output_format,
            constraints: exercise.constraints,
            sample_input: exercise.sample_input,
            sample_output: exercise.sample_output,
            explanation: exercise.explanation,
            difficulty: exercise.difficulty,
            initial_code: exercise.initial_code,
            xp_reward: exercise.xp_reward,
            hint_cost: exercise.hint_cost,
            max_score: exercise.max_score,
            time_limit_seconds: exercise.time_limit_seconds,
            memory_limit_mb: exercise.memory_limit_mb,
            lesson: {
                lesson_id: exercise.lesson.lesson_id,
                lesson_title: exercise.lesson.lesson_title,
                section_id: exercise.lesson.section_id,
            },
            steps,
            test_cases_count: 10,
            user_progress: {
                is_completed: isCompleted,
                best_score: bestScore,
                total_attempts: totalAttempts,
            },
        };
    }
    async markExerciseCompleted(userId, completedDto) {
        const { exercise_id, submitted_code, pass_percentage, test_cases_passed, total_test_cases, execution_time_ms, memory_used_mb, language } = completedDto;
        if (pass_percentage < 70) {
            throw new common_1.BadRequestException('Phải đạt tối thiểu 70% để hoàn thành bài tập');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const exercise = await queryRunner.manager.findOne(exercise_entity_1.Exercise, {
                where: { exercise_id, is_active: true },
                relations: ['lesson'],
            });
            if (!exercise) {
                throw new common_1.NotFoundException('Bài tập không tồn tại');
            }
            const user = await queryRunner.manager.findOne(user_entity_1.User, {
                where: { user_id: userId },
            });
            if (!user) {
                throw new common_1.NotFoundException('User không tồn tại');
            }
            const existingSubmission = await queryRunner.manager.findOne(exercise_submissions_entity_1.ExerciseSubmission, {
                where: {
                    user_id: userId,
                    exercise_id,
                    status: 'accepted'
                },
            });
            const isFirstTimeComplete = !existingSubmission;
            let xpEarned = 0;
            const score = Math.round((test_cases_passed / total_test_cases) * exercise.max_score);
            let performanceGrade = 'C';
            if (pass_percentage === 100)
                performanceGrade = 'A+';
            else if (pass_percentage >= 90)
                performanceGrade = 'A';
            else if (pass_percentage >= 80)
                performanceGrade = 'B';
            else if (pass_percentage >= 70)
                performanceGrade = 'C';
            const submission = queryRunner.manager.create(exercise_submissions_entity_1.ExerciseSubmission, {
                user_id: userId,
                exercise_id,
                submitted_code,
                language,
                status: 'accepted',
                score,
                performance_grade: performanceGrade,
                execution_time_ms,
                memory_used_mb,
                test_cases_passed,
                total_test_cases,
            });
            await queryRunner.manager.save(submission);
            if (isFirstTimeComplete) {
                xpEarned = exercise.xp_reward;
                user.total_xp += xpEarned;
                await queryRunner.manager.save(user);
                const xpTransaction = queryRunner.manager.create(xp_transactions_entity_1.XpTransaction, {
                    user_id: userId,
                    xp_amount: xpEarned,
                    transaction_type: 'exercise',
                    reference_id: exercise_id,
                    reference_type: 'exercise',
                    description: `Hoàn thành bài tập: ${exercise.exercise_title}`,
                });
                await queryRunner.manager.save(xpTransaction);
            }
            const aiFeedback = await this.geminiAIService.evaluateCode(submitted_code, exercise.problem_description, pass_percentage);
            submission.ai_feedback = JSON.stringify(aiFeedback);
            await queryRunner.manager.save(submission);
            await queryRunner.commitTransaction();
            console.log('🔄 Updating lesson progress...');
            await this.userProgressService.updateLessonProgressAfterSubmit(userId, exercise.lesson_id, exercise_id, true);
            console.log('✅ Lesson progress updated');
            console.log('🔔 Creating notification...');
            try {
                const now = new Date();
                const formattedDate = now.toLocaleString('vi-VN', {
                    weekday: 'long',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                });
                await this.notificationService.create({
                    userId,
                    type: 'achievement',
                    title: isFirstTimeComplete ? '🎉 Hoàn thành bài tập!' : '✅ Cải thiện kết quả!',
                    message: isFirstTimeComplete
                        ? `Chúc mừng! Bạn vừa hoàn thành bài tập "${exercise.exercise_title}" và nhận được ${xpEarned} XP\n📅 ${formattedDate}`
                        : `Bạn đã cải thiện kết quả bài tập "${exercise.exercise_title}" với điểm ${performanceGrade}\n📅 ${formattedDate}`,
                    priority: isFirstTimeComplete ? 'high' : 'medium',
                    actionUrl: `/exercises/${exercise_id}`,
                    metadata: {
                        exercise_id,
                        exercise_title: exercise.exercise_title,
                        xp_earned: xpEarned,
                        performance_grade: performanceGrade,
                        score,
                        is_first_complete: isFirstTimeComplete,
                        completed_at: now.toISOString(),
                    },
                });
                console.log('✅ Notification created');
            }
            catch (notifError) {
                console.error('❌ Failed to create notification:', notifError);
            }
            const lessonProgress = await this.userProgressService.getLessonDetailWithProgress(userId, exercise.lesson_id);
            return {
                success: true,
                message: isFirstTimeComplete
                    ? 'Chúc mừng! Bạn đã hoàn thành bài tập lần đầu tiên!'
                    : 'Bài tập đã được hoàn thành trước đó',
                exercise_completed: true,
                xp_earned: xpEarned,
                total_xp: user.total_xp,
                performance_grade: performanceGrade,
                ai_feedback: aiFeedback,
                lesson_progress: {
                    completed_exercises: lessonProgress.completed_exercises,
                    total_exercises: lessonProgress.total_exercises,
                    lesson_completed: lessonProgress.is_completed,
                    completion_percentage: lessonProgress.completion_percentage,
                },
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
    async getSubmissionHistory(userId, exerciseId) {
        return this.submissionRepository.find({
            where: { user_id: userId, exercise_id: exerciseId },
            order: { submitted_at: 'DESC' },
            take: 10,
        });
    }
    async generateHintForExercise(exerciseId, userId, hintDto) {
        const exercise = await this.exerciseRepository.findOne({
            where: { exercise_id: exerciseId, is_active: true },
        });
        if (!exercise) {
            throw new common_1.NotFoundException('Bài tập không tồn tại');
        }
        const user = await this.userRepository.findOne({
            where: { user_id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User không tồn tại');
        }
        try {
            const hint = await this.geminiAIService.generateNextStepsHint(exercise.problem_description, hintDto.current_code, hintDto.language);
            return {
                success: true,
                exercise_title: exercise.exercise_title,
                hint: hint,
                timestamp: new Date(),
            };
        }
        catch (error) {
            console.error('Error generating hint:', error);
            throw new common_1.BadRequestException('Không thể tạo gợi ý lúc này. Vui lòng thử lại.');
        }
    }
};
exports.ExercisesService = ExercisesService;
exports.ExercisesService = ExercisesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(1, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_steps_entity_1.ExerciseStep)),
    __param(4, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(5, (0, typeorm_1.InjectRepository)(xp_transactions_entity_1.XpTransaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        ai_service_1.GeminiAIService,
        typeorm_2.DataSource,
        user_progress_service_1.UserProgressService,
        notifications_service_1.NotificationService])
], ExercisesService);
//# sourceMappingURL=exercises.service.js.map