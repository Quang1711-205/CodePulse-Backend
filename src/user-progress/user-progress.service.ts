import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { LearningPath } from 'src/entities/learning-path.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserSectionProgress } from 'src/entities/user-section-progress.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { User } from 'src/entities/user.entity';
import { CourseCardDto } from './dto/course-card.dto';
import { CourseDetailProgressDto } from './dto/course-detail.dto';
import { LessonDetailProgressDto} from './dto/lesson-detail.dto';
import { UpdateLessonProgressDto } from './dto/update-progress.dto';
import { StartLessonDto } from './dto/update-progress.dto';

@Injectable()
export class UserProgressService {
  private readonly logger = new Logger(UserProgressService.name);

  constructor(
    @InjectRepository(LearningPath)
    private pathRepository: Repository<LearningPath>,
    @InjectRepository(PathSection)
    private sectionRepository: Repository<PathSection>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(Exercise)
    private exerciseRepository: Repository<Exercise>,
    @InjectRepository(UserPathProgress)
    private userPathProgressRepository: Repository<UserPathProgress>,
    @InjectRepository(UserSectionProgress)
    private userSectionProgressRepository: Repository<UserSectionProgress>,
    @InjectRepository(UserLessonProgress)
    private userLessonProgressRepository: Repository<UserLessonProgress>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepository: Repository<ExerciseSubmission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  // ===== LẤY DANH SÁCH KHÓA HỌC (Course List Screen) =====
  async getAllCoursesWithProgress(userId: number): Promise<CourseCardDto[]> {
    const paths = await this.pathRepository.find({
      where: { is_active: true },
      relations: ['sections', 'sections.lessons'],
      order: { display_order: 'ASC' },
    });

    const coursesWithProgress = await Promise.all(
      paths.map(async (path) => {
        // Lấy user progress
        const userProgress = await this.userPathProgressRepository.findOne({
          where: { user_id: userId, path_id: path.path_id },
        });

        // Đếm sections và lessons
        const totalSections = path.sections.filter(s => s.is_active).length;
        const totalLessons = path.sections.reduce(
          (sum, section) => sum + section.lessons.filter(l => l.is_active).length,
          0
        );

        // Đếm lessons đã hoàn thành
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

        // Tính progress percentage
        const progressPercentage = totalLessons > 0 
          ? Math.round((completedLessons / totalLessons) * 100) 
          : 0;

        // Mock data cho rating và students (có thể query thực từ DB)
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
          average_rating: 4.6, // Mock - có thể tính từ course_ratings
          progress_percentage: progressPercentage,
          is_enrolled: !!userProgress,
          completed_lessons: completedLessons,
          total_lessons_in_path: totalLessons,
        } as CourseCardDto;
      })
    );

    return coursesWithProgress;
  }

  // ===== LẤY CHI TIẾT KHÓA HỌC (Course Detail Screen) =====
  async getCourseDetailWithProgress(
    userId: number, 
    pathId: number
  ): Promise<CourseDetailProgressDto> {
    const path = await this.pathRepository.findOne({
      where: { path_id: pathId, is_active: true },
      relations: ['sections', 'sections.lessons', 'sections.lessons.exercises'],
    });

    if (!path) {
      throw new NotFoundException('Khóa học không tồn tại');
    }

    // Lấy user path progress
    const userPathProgress = await this.userPathProgressRepository.findOne({
      where: { user_id: userId, path_id: pathId },
    });

    // Lấy tất cả lesson progress của user trong path này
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

    const lessonProgressMap = new Map(
      lessonProgresses.map(lp => [lp.lesson_id, lp])
    );

    // Lấy section progress
    const sectionProgresses = await this.userSectionProgressRepository.find({
      where: {
        user_id: userId,
        section: {
          path_id: pathId
        }
      },
      relations: ['section']
    });

    const sectionProgressMap = new Map(
      sectionProgresses.map(sp => [sp.section_id, sp])
    );

    // Build sections với progress
    const sections = await Promise.all(
      path.sections
        .filter(section => section.is_active)
        .sort((a, b) => a.display_order - b.display_order)
        .map(async (section) => {
          const sectionProgress = sectionProgressMap.get(section.section_id);
          
          const lessons = await Promise.all(
            section.lessons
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
                  language: 'python', // Có thể lấy từ exercises
                  total_exercises: totalExercises,
                  is_completed: lessonProgress?.is_completed || false,
                  completion_percentage: lessonProgress?.completion_percentage || 0,
                  completed_exercises: completedExercises,
                };
              })
          );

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
        })
    );

    // Tính tổng progress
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

  // ===== LẤY CHI TIẾT BÀI HỌC (Lesson Detail Screen) =====
  async getLessonDetailWithProgress(
    userId: number,
    lessonId: number
  ): Promise<LessonDetailProgressDto> {
    const lesson = await this.lessonRepository.findOne({
      where: { lesson_id: lessonId, is_active: true },
      relations: ['section', 'section.path', 'exercises'],
    });

    if (!lesson) {
      throw new NotFoundException('Bài học không tồn tại');
    }

    // Lấy lesson progress
    const lessonProgress = await this.userLessonProgressRepository.findOne({
      where: { user_id: userId, lesson_id: lessonId },
    });

    // Lấy tất cả submissions của user cho các exercises trong lesson này
    const submissions = await this.submissionRepository.find({
      where: {
        user_id: userId,
        exercise: {
          lesson_id: lessonId
        }
      },
      relations: ['exercise']
    });

    // Group submissions by exercise_id và lấy best score
    const exerciseSubmissionMap = new Map<number, ExerciseSubmission[]>();
    submissions.forEach(sub => {
      const list = exerciseSubmissionMap.get(sub.exercise_id) || [];
      list.push(sub);
      exerciseSubmissionMap.set(sub.exercise_id, list);
    });

    // Build exercises với progress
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

        // ✅ TÌM SUBMISSION TỐT NHẤT (highest score)
        let bestSubmission = null;
        if (subs.length > 0) {
          bestSubmission = subs.reduce((best, current) => {
            return current.score > best.score ? current : best;
          }, subs[0]);
        }

        let status: 'not_started' | 'in_progress' | 'completed' = 'not_started';
        if (isCompleted) status = 'completed';
        else if (subs.length > 0) status = 'in_progress';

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
          // ✅ THÊM THÔNG TIN SUBMISSION TỐT NHẤT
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

    // Tìm previous và next lesson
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

  // ===== BẮT ĐẦU HỌC BÀI (Start Lesson) =====
  async startLesson(userId: number, dto: StartLessonDto): Promise<{ success: boolean; message: string }> {
    const lesson = await this.lessonRepository.findOne({
      where: { lesson_id: dto.lesson_id, is_active: true },
      relations: ['section', 'section.path'],
    });

    if (!lesson) {
      throw new NotFoundException('Bài học không tồn tại');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Tạo/Update lesson progress
      let lessonProgress = await queryRunner.manager.findOne(UserLessonProgress, {
        where: { user_id: userId, lesson_id: dto.lesson_id },
      });

      if (!lessonProgress) {
        // Đếm total exercises
        const totalExercises = await queryRunner.manager.count(Exercise, {
          where: { lesson_id: dto.lesson_id, is_active: true },
        });

        lessonProgress = queryRunner.manager.create(UserLessonProgress, {
          user_id: userId,
          lesson_id: dto.lesson_id,
          total_exercises: totalExercises,
          started_at: new Date(),
        });
      }

      lessonProgress.last_accessed_at = new Date();
      await queryRunner.manager.save(lessonProgress);

      // 2. Tạo/Update section progress
      let sectionProgress = await queryRunner.manager.findOne(UserSectionProgress, {
        where: { user_id: userId, section_id: lesson.section_id },
      });

      if (!sectionProgress) {
        sectionProgress = queryRunner.manager.create(UserSectionProgress, {
          user_id: userId,
          section_id: lesson.section_id,
          started_at: new Date(),
        });
        await queryRunner.manager.save(sectionProgress);
      }

      // 3. Tạo/Update path progress
      let pathProgress = await queryRunner.manager.findOne(UserPathProgress, {
        where: { user_id: userId, path_id: lesson.section.path_id },
      });

      if (!pathProgress) {
        pathProgress = queryRunner.manager.create(UserPathProgress, {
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
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // ===== CẬP NHẬT PROGRESS (Theory viewed, Quiz completed) =====
  async updateLessonProgress(
    userId: number,
    dto: { lesson_id: number; theory_viewed?: boolean; quiz_completed?: boolean },
  ): Promise<{ success: boolean; message: string }> {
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
      // Update theory_viewed hoặc quiz_completed
      if (dto.theory_viewed !== undefined) {
        lessonProgress.theory_viewed = dto.theory_viewed;
      }

      if (dto.quiz_completed !== undefined) {
        lessonProgress.quiz_completed = dto.quiz_completed;
      }

      lessonProgress.last_accessed_at = new Date();

      // ✅ Tính lại progress ĐÚNG
      let progress = 0;

      if (lessonProgress.theory_viewed) {
        progress += 20;
      }

      if (lessonProgress.quiz_completed) {
        progress += 20;
      }

      // Exercise progress (60%)
      if (lessonProgress.total_exercises > 0) {
        progress +=
          (lessonProgress.completed_exercises / lessonProgress.total_exercises) * 60;
      }

      lessonProgress.completion_percentage = Math.min(100, Math.round(progress));

      // Check completion
      const allExercisesCompleted =
        lessonProgress.completed_exercises >= lessonProgress.total_exercises &&
        lessonProgress.total_exercises > 0;

      if (
        allExercisesCompleted &&
        lessonProgress.theory_viewed &&
        lessonProgress.quiz_completed
      ) {
        lessonProgress.is_completed = true;
        lessonProgress.completion_percentage = 100;
        lessonProgress.completed_at = new Date();
      }

      await queryRunner.manager.save(lessonProgress);

      // Cập nhật section & path
      await this.updateSectionProgress(
        userId,
        lessonProgress.lesson.section_id,
        queryRunner,
      );
      await this.updatePathProgress(
        userId,
        lessonProgress.lesson.section.path_id,
        queryRunner,
      );

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Cập nhật tiến độ thành công',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // ===== HELPER: Cập nhật Section Progress =====
  private async updateSectionProgress(
    userId: number, 
    sectionId: number, 
    queryRunner: any
  ): Promise<void> {
    const sectionProgress = await queryRunner.manager.findOne(UserSectionProgress, {
      where: { user_id: userId, section_id: sectionId },
    });

    if (!sectionProgress) return;

    // Đếm lessons completed trong section
    const completedLessons = await queryRunner.manager.count(UserLessonProgress, {
      where: {
        user_id: userId,
        is_completed: true,
        lesson: { section_id: sectionId }
      }
    });

    const totalLessons = await queryRunner.manager.count(Lesson, {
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

  // ===== HELPER: Cập nhật Path Progress =====
  private async updatePathProgress(
    userId: number,
    pathId: number,
    queryRunner: any,
  ): Promise<void> {
    const pathProgress = await queryRunner.manager.findOne('user_path_progress', {
      where: { user_id: userId, path_id: pathId },
    });

    if (!pathProgress) return;

    // Đếm total lessons trong path
    const totalLessons = await queryRunner.manager
      .createQueryBuilder('lessons', 'lesson')
      .innerJoin('lesson.section', 'section')
      .where('section.path_id = :pathId', { pathId })
      .andWhere('lesson.is_active = :active', { active: true })
      .getCount();

    // ✅ Đếm completed lessons (UNIQUE, không trùng lặp)
    const completedLessons = await queryRunner.manager
      .createQueryBuilder(UserLessonProgress, 'ulp')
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


  // Update mới
    async updateLessonProgressAfterSubmit(
    userId: number,
    lessonId: number,
    exerciseId: number,
    isAccepted: boolean,
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Lấy hoặc tạo lesson progress
      let lessonProgress = await queryRunner.manager.findOne(UserLessonProgress, {
        where: { user_id: userId, lesson_id: lessonId },
        relations: ['lesson', 'lesson.section'],
      });

      if (!lessonProgress) {
        // Nếu chưa có, tạo mới
        const totalExercises = await queryRunner.manager.count(Exercise, {
          where: { lesson_id: lessonId, is_active: true },
        });

        lessonProgress = queryRunner.manager.create(UserLessonProgress, {
          user_id: userId,
          lesson_id: lessonId,
          total_exercises: totalExercises,
          started_at: new Date(),
        });
      }

      // 2. ✅ Đếm số exercise ĐÃ HOÀN THÀNH (unique exercises with accepted status)
      const completedExercises = await queryRunner.manager
        .createQueryBuilder(ExerciseSubmission, 'sub')
        .select('COUNT(DISTINCT sub.exercise_id)', 'count')
        .where('sub.user_id = :userId', { userId })
        .andWhere('sub.status = :status', { status: 'accepted' })
        .andWhere('sub.exercise_id IN (SELECT exercise_id FROM exercises WHERE lesson_id = :lessonId)', { lessonId })
        .getRawOne();

      const completedCount = parseInt(completedExercises.count) || 0;

      // ✅ CẬP NHẬT: Chỉ set = completedCount, KHÔNG cộng dồn
      lessonProgress.completed_exercises = completedCount;
      lessonProgress.last_accessed_at = new Date();

      // 3. Tính completion percentage
      const totalExercises = lessonProgress.total_exercises;
      
      // Formula: 20% theory + 20% quiz + 60% exercises
      let progress = 0;
      
      if (lessonProgress.theory_viewed) {
        progress += 20;
      }
      
      if (lessonProgress.quiz_completed) {
        progress += 20;
      }
      
      // ✅ FIX: Exercises chiếm 60%, tính dựa trên số exercise UNIQUE đã hoàn thành
      if (totalExercises > 0) {
        progress += (completedCount / totalExercises) * 60;
      }

      lessonProgress.completion_percentage = Math.min(100, Math.round(progress));

      // 4. Check nếu đã completed 100%
      const allExercisesCompleted = completedCount >= totalExercises && totalExercises > 0;
      
      if (
        allExercisesCompleted &&
        lessonProgress.theory_viewed &&
        lessonProgress.quiz_completed &&
        !lessonProgress.is_completed
      ) {
        lessonProgress.is_completed = true;
        lessonProgress.completion_percentage = 100;
        lessonProgress.completed_at = new Date();
        
        this.logger.log(`✅ Lesson ${lessonId} completed by user ${userId}`);
      }

      await queryRunner.manager.save(lessonProgress);

      // 5. Cập nhật section và path progress
      if (lessonProgress.lesson?.section_id) {
        await this.updateSectionProgress(userId, lessonProgress.lesson.section_id, queryRunner);
      }

      if (lessonProgress.lesson?.section?.path_id) {
        await this.updatePathProgress(userId, lessonProgress.lesson.section.path_id, queryRunner);
      }

      await queryRunner.commitTransaction();
      
      this.logger.log(
        `Progress updated: User ${userId}, Lesson ${lessonId} - ${completedCount}/${totalExercises} exercises (${lessonProgress.completion_percentage}%)`
      );

    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Failed to update lesson progress: ${error.message}`);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
