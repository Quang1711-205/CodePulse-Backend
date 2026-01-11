import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from '../entities/lesson.entity';
import { PathSection } from '../entities/path-sections.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserLessonProgress } from '../entities/user-lesson-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { ExerciseSubmission } from '../entities/exercise-submissions.entity';
import { LessonReviewQuiz } from '../entities/lesson-review-quizzes.entity';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
    @InjectRepository(PathSection)
    private sectionRepo: Repository<PathSection>,
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
    @InjectRepository(UserLessonProgress)
    private lessonProgressRepo: Repository<UserLessonProgress>,
    @InjectRepository(UserSectionProgress)
    private sectionProgressRepo: Repository<UserSectionProgress>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepo: Repository<UserPathProgress>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepo: Repository<ExerciseSubmission>,
    @InjectRepository(LessonReviewQuiz)
    private quizRepo: Repository<LessonReviewQuiz>,
  ) {}

  async getLessonsBySection(sectionId: number, userId: number) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId, is_active: true },
      relations: ['path'],
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    const lessons = await this.lessonRepo.find({
      where: { section_id: sectionId, is_active: true },
      order: { display_order: 'ASC' },
    });

    // Get progress for each lesson
    const lessonsWithProgress = await Promise.all(
      lessons.map(async (lesson) => {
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
      }),
    );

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

  async getLessonDetail(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
      relations: ['section', 'section.path'],
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Get progress
    const progress = await this.lessonProgressRepo.findOne({
      where: { user_id: userId, lesson_id: lessonId },
    });

    // Get exercises count
    const totalExercises = await this.exerciseRepo.count({
      where: { lesson_id: lessonId, is_active: true },
    });

    // Get quiz info
    const quiz = await this.quizRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
    });

    // Get next and previous lessons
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

  async getLessonContent(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
      relations: ['section'],
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Mark theory as viewed if not already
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

  async getLessonExercises(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const exercises = await this.exerciseRepo.find({
      where: { lesson_id: lessonId, is_active: true },
      order: { display_order: 'ASC' },
    });

    // Get submission status for each exercise
    const exercisesWithStatus = await Promise.all(
      exercises.map(async (exercise) => {
        // Get best submission
        const bestSubmission = await this.submissionRepo
          .createQueryBuilder('submission')
          .where('submission.user_id = :userId', { userId })
          .andWhere('submission.exercise_id = :exerciseId', {
            exerciseId: exercise.exercise_id,
          })
          .orderBy('submission.score', 'DESC')
          .addOrderBy('submission.submitted_at', 'DESC')
          .getOne();

        // Get total submissions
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
      }),
    );

    return {
      success: true,
      data: {
        lessonId: lesson.lesson_id,
        lessonTitle: lesson.lesson_title,
        exercises: exercisesWithStatus,
      },
    };
  }

  async getLessonProgress(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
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

  async startLesson(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
      relations: ['section'],
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Check if already started
    let progress = await this.lessonProgressRepo.findOne({
      where: { user_id: userId, lesson_id: lessonId },
    });

    if (progress) {
      // Update last accessed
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

    // Get total exercises
    const totalExercises = await this.exerciseRepo.count({
      where: { lesson_id: lessonId, is_active: true },
    });

    // Create new progress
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

    // Update section progress if needed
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

  async markTheoryViewed(lessonId: number, userId: number) {
    let progress = await this.lessonProgressRepo.findOne({
      where: { user_id: userId, lesson_id: lessonId },
    });

    if (!progress) {
      // Create progress if not exists
      const lesson = await this.lessonRepo.findOne({
        where: { lesson_id: lessonId, is_active: true },
      });

      if (!lesson) {
        throw new NotFoundException('Lesson not found');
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
    } else {
      progress.theory_viewed = true;
      progress.last_accessed_at = new Date();
    }

    await this.lessonProgressRepo.save(progress);

    // Recalculate completion percentage
    await this.updateLessonProgress(lessonId, userId);

    return {
      success: true,
      message: 'Theory marked as viewed',
    };
  }

  async getNextLesson(lessonId: number) {
    const currentLesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    if (!currentLesson) {
      throw new NotFoundException('Lesson not found');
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

  async getPreviousLesson(lessonId: number) {
    const currentLesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    if (!currentLesson) {
      throw new NotFoundException('Lesson not found');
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

  // Helper method to update lesson progress percentage
  async updateLessonProgress(lessonId: number, userId: number) {
    const progress = await this.lessonProgressRepo.findOne({
      where: { user_id: userId, lesson_id: lessonId },
    });

    if (!progress) return;

    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    // Check if has quiz
    const hasQuiz = await this.quizRepo.findOne({
      where: { lesson_id: lessonId, is_active: true },
    });

    let completionPercentage = 0;
    const weights = {
      theory: 20, // 20%
      exercises: hasQuiz ? 60 : 80, // 60% or 80% if no quiz
      quiz: hasQuiz ? 20 : 0, // 20% or 0% if no quiz
    };

    // Theory viewed
    if (progress.theory_viewed) {
      completionPercentage += weights.theory;
    }

    // Exercises completed
    if (progress.total_exercises > 0) {
      const exercisePercentage =
        (progress.completed_exercises / progress.total_exercises) * weights.exercises;
      completionPercentage += exercisePercentage;
    } else {
      // No exercises, count as completed
      completionPercentage += weights.exercises;
    }

    // Quiz completed
    if (progress.quiz_completed) {
      completionPercentage += weights.quiz;
    } else if (!hasQuiz) {
      // No quiz, count as completed
      completionPercentage += weights.quiz;
    }

    progress.completion_percentage = completionPercentage;
    progress.is_completed = completionPercentage >= 100;

    if (progress.is_completed && !progress.completed_at) {
      progress.completed_at = new Date();
    }

    await this.lessonProgressRepo.save(progress);

    // Update section and path progress
    await this.updateSectionProgress(lesson.section_id, userId);
  }

  // Helper method to update section progress
  private async updateSectionProgress(sectionId: number, userId: number) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
    });

    if (!section) return;

    // Get all lessons in section
    const lessons = await this.lessonRepo.find({
      where: { section_id: sectionId, is_active: true },
    });

    if (lessons.length === 0) return;

    // Get progress for all lessons
    const lessonsProgress = await Promise.all(
      lessons.map((lesson) =>
        this.lessonProgressRepo.findOne({
          where: { user_id: userId, lesson_id: lesson.lesson_id },
        }),
      ),
    );

    // Calculate section completion percentage
    const totalCompletion = lessonsProgress.reduce((sum, progress) => {
      return sum + (progress ? Number(progress.completion_percentage) : 0);
    }, 0);

    const sectionCompletionPercentage = totalCompletion / lessons.length;

    // Update or create section progress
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
    } else {
      sectionProgress.completion_percentage = sectionCompletionPercentage;
      sectionProgress.is_completed = sectionCompletionPercentage >= 100;

      if (sectionProgress.is_completed && !sectionProgress.completed_at) {
        sectionProgress.completed_at = new Date();
      }
    }

    await this.sectionProgressRepo.save(sectionProgress);

    // Update path progress
    await this.updatePathProgress(section.path_id, userId);
  }

  // Helper method to update path progress
  private async updatePathProgress(pathId: number, userId: number) {
    // Get all sections in path
    const sections = await this.sectionRepo.find({
      where: { path_id: pathId, is_active: true },
    });

    if (sections.length === 0) return;

    // Get progress for all sections
    const sectionsProgress = await Promise.all(
      sections.map((section) =>
        this.sectionProgressRepo.findOne({
          where: { user_id: userId, section_id: section.section_id },
        }),
      ),
    );

    // Calculate path completion percentage
    const totalCompletion = sectionsProgress.reduce((sum, progress) => {
      return sum + (progress ? Number(progress.completion_percentage) : 0);
    }, 0);

    const pathCompletionPercentage = totalCompletion / sections.length;

    // Update or create path progress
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
    } else {
      pathProgress.completion_percentage = pathCompletionPercentage;
      pathProgress.is_completed = pathCompletionPercentage >= 100;

      if (pathProgress.is_completed && !pathProgress.completed_at) {
        pathProgress.completed_at = new Date();
      }
    }

    await this.pathProgressRepo.save(pathProgress);
  }
}