import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, In } from 'typeorm';

import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(LearningPath)
    private readonly pathRepo: Repository<LearningPath>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(Exercise)
    private readonly exerciseRepo: Repository<Exercise>,
    @InjectRepository(UserPathProgress)
    private readonly pathProgressRepo: Repository<UserPathProgress>,
    @InjectRepository(UserLessonProgress)
    private readonly lessonProgressRepo: Repository<UserLessonProgress>,
    @InjectRepository(ExerciseSubmission)
    private readonly submissionRepo: Repository<ExerciseSubmission>,
  ) {}

  // =====================================================
  // GET PERSONALIZED RECOMMENDATIONS
  // =====================================================
  async getRecommendations(userId: number) {
    const [paths, lessons, exercises] = await Promise.all([
      this.getRecommendedPaths(userId),
      this.getRecommendedLessons(userId),
      this.getRecommendedExercises(userId),
    ]);

    return {
      recommendedPaths: paths,
      recommendedLessons: lessons,
      recommendedExercises: exercises,
    };
  }

  // =====================================================
  // RECOMMEND LEARNING PATHS
  // =====================================================
  private async getRecommendedPaths(userId: number, limit = 3) {
    const user = await this.userRepo.findOne({ where: { user_id: userId } });
    const userLevel = Math.floor(user.total_xp / 100);

    // Get completed and in-progress paths
    const userPaths = await this.pathProgressRepo.find({
      where: { user_id: userId },
      select: ['path_id', 'is_completed', 'completion_percentage'],
    });

    const completedPathIds = userPaths
      .filter((p) => p.is_completed)
      .map((p) => p.path_id);

    // Determine suitable difficulty
    let difficulties: string[];
    if (userLevel < 5) {
      difficulties = ['beginner'];
    } else if (userLevel < 15) {
      difficulties = ['beginner', 'intermediate'];
    } else {
      difficulties = ['intermediate', 'advanced'];
    }

    // Query suitable paths
    const queryBuilder = this.pathRepo
      .createQueryBuilder('lp')
      .where('lp.is_active = true')
      .andWhere('lp.difficulty_level IN (:...difficulties)', { difficulties });

    if (completedPathIds.length > 0) {
      queryBuilder.andWhere('lp.path_id NOT IN (:...completedIds)', {
        completedIds: completedPathIds,
      });
    }

    const paths = await queryBuilder.limit(limit * 2).getMany();

    // Calculate match scores
    const scoredPaths = paths.map((path) => {
      let matchScore = 50;
      const reason: string[] = [];

      // Difficulty matching
      if (path.difficulty_level === 'beginner' && userLevel < 5) {
        matchScore += 30;
        reason.push('Phù hợp với người mới bắt đầu');
      } else if (path.difficulty_level === 'intermediate' && userLevel >= 5 && userLevel < 15) {
        matchScore += 35;
        reason.push('Phù hợp với trình độ trung cấp');
      } else if (path.difficulty_level === 'advanced' && userLevel >= 15) {
        matchScore += 40;
        reason.push('Thử thách cho người học nâng cao');
      }

      // In-progress bonus
      const inProgress = userPaths.find(
        (up) => up.path_id === path.path_id && !up.is_completed,
      );
      if (inProgress) {
        matchScore += 20;
        reason.push(`Đang học (${inProgress.completion_percentage}%)`);
      }

      return {
        pathId: path.path_id,
        pathName: path.path_name,
        description: path.description,
        difficultyLevel: path.difficulty_level,
        estimatedHours: path.estimated_hours,
        matchScore,
        reason: reason.join(', ') || 'Khóa học chất lượng',
        tags: [], // TODO: Add tags from metadata
      };
    });

    return scoredPaths
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  }

  // =====================================================
  // RECOMMEND NEXT LESSONS
  // =====================================================
  private async getRecommendedLessons(userId: number, limit = 3) {
    // Find lessons user is currently working on
    const inProgressLessons = await this.lessonProgressRepo
      .createQueryBuilder('ulp')
      .leftJoinAndSelect('ulp.lesson', 'l')
      .leftJoinAndSelect('l.section', 's')
      .leftJoinAndSelect('s.path', 'p')
      .where('ulp.user_id = :userId', { userId })
      .andWhere('ulp.is_completed = false')
      .andWhere('ulp.completion_percentage > 0')
      .orderBy('ulp.last_accessed_at', 'DESC')
      .limit(limit)
      .getMany();

    return inProgressLessons.map((ulp) => ({
      lessonId: ulp.lesson.lesson_id,
      lessonTitle: ulp.lesson.lesson_title,
      sectionName: ulp.lesson.section.section_name,
      pathName: ulp.lesson.section.path.path_name,
      estimatedMinutes: ulp.lesson.estimated_minutes,
      reason: `Tiếp tục học (${ulp.completion_percentage}% hoàn thành)`,
    }));
  }

  // =====================================================
  // RECOMMEND EXERCISES
  // =====================================================
  private async getRecommendedExercises(userId: number, limit = 5) {
    // Get exercises user hasn't solved yet
    const solvedExerciseIds = await this.submissionRepo
      .createQueryBuilder('es')
      .where('es.user_id = :userId', { userId })
      .andWhere('es.status = :status', { status: 'accepted' })
      .select('es.exercise_id')
      .distinct(true)
      .getRawMany();

    const solvedIds = solvedExerciseIds.map((e) => e.exercise_id);

    // Get exercises from lessons user is currently studying
    const currentLessons = await this.lessonProgressRepo
      .createQueryBuilder('ulp')
      .where('ulp.user_id = :userId', { userId })
      .andWhere('ulp.is_completed = false')
      .select('ulp.lesson_id')
      .getRawMany();

    const lessonIds = currentLessons.map((l) => l.lessonId);

    if (lessonIds.length === 0) {
      return [];
    }

    const queryBuilder = this.exerciseRepo
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.lesson', 'l')
      .where('e.lesson_id IN (:...lessonIds)', { lessonIds })
      .andWhere('e.is_active = true');

    if (solvedIds.length > 0) {
      queryBuilder.andWhere('e.exercise_id NOT IN (:...solvedIds)', { solvedIds });
    }

    const exercises = await queryBuilder
      .orderBy('e.display_order', 'ASC')
      .limit(limit)
      .getMany();

    return exercises.map((e) => ({
      exerciseId: e.exercise_id,
      exerciseTitle: e.exercise_title,
      difficulty: e.difficulty,
      lessonTitle: e.lesson.lesson_title,
      xpReward: e.xp_reward,
      reason: 'Bài tập trong bài học đang học',
    }));
  }
}