import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { MarkExerciseCompletedDto } from './dto/mark-completed.dto';
import { ExerciseDetailDto } from './dto/exercise-detail.dto';
import { CompletionResultDto } from './dto/completion-result.dto';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { User } from 'src/entities/user.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GeminiAIService } from './ai.service';
import { GetHintDto } from './dto/get-hint.dto';
import { UserProgressService } from '../user-progress/user-progress.service';

@Injectable()
export class ExercisesService {
  constructor(
    @InjectRepository(Exercise)
    private exerciseRepository: Repository<Exercise>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepository: Repository<ExerciseSubmission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(ExerciseStep)
    private stepRepository: Repository<ExerciseStep>,
    @InjectRepository(UserLessonProgress)
    private lessonProgressRepository: Repository<UserLessonProgress>,
    @InjectRepository(XpTransaction)
    private xpTransactionRepository: Repository<XpTransaction>,
    private geminiAIService: GeminiAIService,
    private dataSource: DataSource,
    private userProgressService: UserProgressService,
  ) {}

  // Lấy chi tiết bài tập
  async getExerciseDetail(exerciseId: number, userId: number): Promise<ExerciseDetailDto> {
    const exercise = await this.exerciseRepository.findOne({
      where: { exercise_id: exerciseId, is_active: true },
      relations: ['lesson', 'lesson.section', 'steps'],
    });

    if (!exercise) {
      throw new NotFoundException('Bài tập không tồn tại');
    }

    // Lấy steps và sắp xếp
    const steps = exercise.steps
      .filter(step => step.is_active)
      .sort((a, b) => a.step_number - b.step_number)
      .map(step => ({
        step_id: step.step_id,
        step_number: step.step_number,
        step_description: step.step_description,
        hint_text: step.hint_text || null,
      }));

    // Lấy thông tin progress của user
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
      test_cases_count: 10, // Có thể query từ DB nếu cần
      user_progress: {
        is_completed: isCompleted,
        best_score: bestScore,
        total_attempts: totalAttempts,
      },
    };
  }

  // Đánh dấu bài tập hoàn thành (khi pass >= 70%)
  // async markExerciseCompleted(
  //   userId: number,
  //   completedDto: MarkExerciseCompletedDto,
  // ): Promise<CompletionResultDto> {
  //   const { 
  //     exercise_id, 
  //     submitted_code, 
  //     pass_percentage, 
  //     test_cases_passed, 
  //     total_test_cases,
  //     execution_time_ms,
  //     memory_used_mb,
  //     language
  //   } = completedDto;

  //   // Validate pass percentage
  //   if (pass_percentage < 70) {
  //     throw new BadRequestException('Phải đạt tối thiểu 70% để hoàn thành bài tập');
  //   }

  //   // Bắt đầu transaction
  //   const queryRunner = this.dataSource.createQueryRunner();
  //   await queryRunner.connect();
  //   await queryRunner.startTransaction();

  //   try {
  //     // 1. Kiểm tra bài tập
  //     const exercise = await queryRunner.manager.findOne(Exercise, {
  //       where: { exercise_id, is_active: true },
  //       relations: ['lesson'],
  //     });

  //     if (!exercise) {
  //       throw new NotFoundException('Bài tập không tồn tại');
  //     }

  //     // 2. Kiểm tra user
  //     const user = await queryRunner.manager.findOne(User, {
  //       where: { user_id: userId },
  //     });

  //     if (!user) {
  //       throw new NotFoundException('User không tồn tại');
  //     }

  //     // 3. Kiểm tra đã complete chưa
  //     const existingSubmission = await queryRunner.manager.findOne(ExerciseSubmission, {
  //       where: { 
  //         user_id: userId, 
  //         exercise_id,
  //         status: 'accepted'
  //       },
  //     });

  //     const isFirstTimeComplete = !existingSubmission;
  //     let xpEarned = 0;

  //     // 4. Tạo submission mới
  //     const score = Math.round((test_cases_passed / total_test_cases) * exercise.max_score);
  //     let performanceGrade = 'C';
      
  //     if (pass_percentage === 100) performanceGrade = 'A+';
  //     else if (pass_percentage >= 90) performanceGrade = 'A';
  //     else if (pass_percentage >= 80) performanceGrade = 'B';
  //     else if (pass_percentage >= 70) performanceGrade = 'C';

  //     const submission = queryRunner.manager.create(ExerciseSubmission, {
  //       user_id: userId,
  //       exercise_id,
  //       submitted_code,
  //       language,
  //       status: 'accepted',
  //       score,
  //       performance_grade: performanceGrade,
  //       execution_time_ms,
  //       memory_used_mb,
  //       test_cases_passed,
  //       total_test_cases,
  //     });

  //     await queryRunner.manager.save(submission);

  //     // 5. Cộng XP (chỉ lần đầu tiên complete)
  //     if (isFirstTimeComplete) {
  //       xpEarned = exercise.xp_reward;
        
  //       user.total_xp += xpEarned;
  //       await queryRunner.manager.save(user);

  //       // Tạo XP transaction
  //       const xpTransaction = queryRunner.manager.create(XpTransaction, {
  //         user_id: userId,
  //         xp_amount: xpEarned,
  //         transaction_type: 'exercise',
  //         reference_id: exercise_id,
  //         reference_type: 'exercise',
  //         description: `Hoàn thành bài tập: ${exercise.exercise_title}`,
  //       });

  //       await queryRunner.manager.save(xpTransaction);
  //     }

  //     // 6. Cập nhật lesson progress
  //     let lessonProgress = await queryRunner.manager.findOne(UserLessonProgress, {
  //       where: { 
  //         user_id: userId, 
  //         lesson_id: exercise.lesson_id 
  //       },
  //     });

  //     if (!lessonProgress) {
  //       lessonProgress = queryRunner.manager.create(UserLessonProgress, {
  //         user_id: userId,
  //         lesson_id: exercise.lesson_id,
  //         started_at: new Date(),
  //       });
  //     }

  //     // Đếm số bài tập completed
  //     const totalExercisesInLesson = await queryRunner.manager.count(Exercise, {
  //       where: { 
  //         lesson_id: exercise.lesson_id,
  //         is_active: true 
  //       },
  //     });

  //     const completedExercises = await queryRunner.manager
  //       .createQueryBuilder(ExerciseSubmission, 'sub')
  //       .innerJoin(Exercise, 'ex', 'ex.exercise_id = sub.exercise_id')
  //       .where('sub.user_id = :userId', { userId })
  //       .andWhere('ex.lesson_id = :lessonId', { lessonId: exercise.lesson_id })
  //       .andWhere('sub.status = :status', { status: 'accepted' })
  //       .groupBy('ex.exercise_id')
  //       .getCount();

  //     lessonProgress.completed_exercises = completedExercises;
  //     lessonProgress.total_exercises = totalExercisesInLesson;
  //     lessonProgress.completion_percentage = (completedExercises / totalExercisesInLesson) * 100;
  //     lessonProgress.last_accessed_at = new Date();

  //     // Check lesson completed
  //     if (lessonProgress.completed_exercises >= lessonProgress.total_exercises) {
  //       lessonProgress.is_completed = true;
  //       lessonProgress.completed_at = new Date();
  //     }

  //     await queryRunner.manager.save(lessonProgress);

  //     // 7. Gọi Gemini AI để đánh giá code
  //     const aiFeedback = await this.geminiAIService.evaluateCode(
  //       submitted_code,
  //       exercise.problem_description,
  //       pass_percentage,
  //     );

  //     // Lưu AI feedback vào submission
  //     submission.ai_feedback = JSON.stringify(aiFeedback);
  //     await queryRunner.manager.save(submission);

  //     // Commit transaction
  //     await queryRunner.commitTransaction();

  //     // 8. Trả về kết quả
  //     return {
  //       success: true,
  //       message: isFirstTimeComplete 
  //         ? 'Chúc mừng! Bạn đã hoàn thành bài tập lần đầu tiên!' 
  //         : 'Bài tập đã được hoàn thành trước đó',
  //       exercise_completed: true,
  //       xp_earned: xpEarned,
  //       total_xp: user.total_xp,
  //       performance_grade: performanceGrade,
  //       ai_feedback: aiFeedback,
  //       lesson_progress: {
  //         completed_exercises: lessonProgress.completed_exercises,
  //         total_exercises: lessonProgress.total_exercises,
  //         lesson_completed: lessonProgress.is_completed,
  //       },
  //     };
  //   } catch (error) {
  //     await queryRunner.rollbackTransaction();
  //     throw error;
  //   } finally {
  //     await queryRunner.release();
  //   }
  // }

    async markExerciseCompleted(
    userId: number,
    completedDto: MarkExerciseCompletedDto,
  ): Promise<CompletionResultDto> {
    const { 
      exercise_id, 
      submitted_code, 
      pass_percentage, 
      test_cases_passed, 
      total_test_cases,
      execution_time_ms,
      memory_used_mb,
      language
    } = completedDto;

    if (pass_percentage < 70) {
      throw new BadRequestException('Phải đạt tối thiểu 70% để hoàn thành bài tập');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Kiểm tra bài tập
      const exercise = await queryRunner.manager.findOne(Exercise, {
        where: { exercise_id, is_active: true },
        relations: ['lesson'],
      });

      if (!exercise) {
        throw new NotFoundException('Bài tập không tồn tại');
      }

      // 2. Kiểm tra user
      const user = await queryRunner.manager.findOne(User, {
        where: { user_id: userId },
      });

      if (!user) {
        throw new NotFoundException('User không tồn tại');
      }

      // 3. Kiểm tra đã complete chưa
      const existingSubmission = await queryRunner.manager.findOne(ExerciseSubmission, {
        where: { 
          user_id: userId, 
          exercise_id,
          status: 'accepted'
        },
      });

      const isFirstTimeComplete = !existingSubmission;
      let xpEarned = 0;

      // 4. Tạo submission mới
      const score = Math.round((test_cases_passed / total_test_cases) * exercise.max_score);
      let performanceGrade = 'C';
      
      if (pass_percentage === 100) performanceGrade = 'A+';
      else if (pass_percentage >= 90) performanceGrade = 'A';
      else if (pass_percentage >= 80) performanceGrade = 'B';
      else if (pass_percentage >= 70) performanceGrade = 'C';

      const submission = queryRunner.manager.create(ExerciseSubmission, {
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

      // 5. Cộng XP (chỉ lần đầu tiên complete)
      if (isFirstTimeComplete) {
        xpEarned = exercise.xp_reward;
        
        user.total_xp += xpEarned;
        await queryRunner.manager.save(user);

        const xpTransaction = queryRunner.manager.create(XpTransaction, {
          user_id: userId,
          xp_amount: xpEarned,
          transaction_type: 'exercise',
          reference_id: exercise_id,
          reference_type: 'exercise',
          description: `Hoàn thành bài tập: ${exercise.exercise_title}`,
        });

        await queryRunner.manager.save(xpTransaction);
      }

      // 6. ✅ Gọi AI để đánh giá code
      const aiFeedback = await this.geminiAIService.evaluateCode(
        submitted_code,
        exercise.problem_description,
        pass_percentage,
      );

      submission.ai_feedback = JSON.stringify(aiFeedback);
      await queryRunner.manager.save(submission);

      await queryRunner.commitTransaction();

      // 7. ✅ CẬP NHẬT LESSON PROGRESS (GỌI SAU KHI COMMIT)
      console.log('🔄 Updating lesson progress...');
      await this.userProgressService.updateLessonProgressAfterSubmit(
        userId,
        exercise.lesson_id,
        exercise_id,
        true, // isAccepted = true
      );
      console.log('✅ Lesson progress updated');

      // 8. ✅ Lấy lesson progress sau khi update
      const lessonProgress = await this.userProgressService.getLessonDetailWithProgress(
        userId,
        exercise.lesson_id,
      );

      // 9. Trả về kết quả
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
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // Lấy lịch sử submit
  async getSubmissionHistory(
    userId: number,
    exerciseId: number,
  ): Promise<ExerciseSubmission[]> {
    return this.submissionRepository.find({
      where: { user_id: userId, exercise_id: exerciseId },
      order: { submitted_at: 'DESC' },
      take: 10,
    });
  }

    async generateHintForExercise(
    exerciseId: number,
    userId: number,
    hintDto: GetHintDto,
  ): Promise<any> {
    // 1. Kiểm tra exercise có tồn tại không
    const exercise = await this.exerciseRepository.findOne({
      where: { exercise_id: exerciseId, is_active: true },
    });

    if (!exercise) {
      throw new NotFoundException('Bài tập không tồn tại');
    }

    // 2. Kiểm tra user (optional - có thể log hint usage)
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
    });

    if (!user) {
      throw new NotFoundException('User không tồn tại');
    }

    // 3. Gọi Gemini AI để sinh gợi ý
    try {
      const hint = await this.geminiAIService.generateNextStepsHint(
        exercise.problem_description,
        hintDto.current_code,
        hintDto.language,
      );

      // 4. Có thể log việc sử dụng hint (optional)
      // await this.logHintUsage(userId, exerciseId);

      // 5. Trả về kết quả
      return {
        success: true,
        exercise_title: exercise.exercise_title,
        hint: hint,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Error generating hint:', error);
      throw new BadRequestException(
        'Không thể tạo gợi ý lúc này. Vui lòng thử lại.',
      );
    }
  }
}
