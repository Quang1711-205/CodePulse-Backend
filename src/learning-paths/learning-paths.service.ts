import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningPath } from '../entities/learning-path.entity';
import { PathSection } from '../entities/path-sections.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { Lesson } from '../entities/lesson.entity';

@Injectable()
export class LearningPathsService {
  constructor(
    @InjectRepository(LearningPath)
    private pathRepo: Repository<LearningPath>,
    @InjectRepository(PathSection)
    private sectionRepo: Repository<PathSection>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepo: Repository<UserPathProgress>,
    @InjectRepository(UserSectionProgress)
    private sectionProgressRepo: Repository<UserSectionProgress>,
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
  ) {}

  async getAllPaths(difficulty?: string, sort?: string) {
    const query = this.pathRepo
      .createQueryBuilder('path')
      .where('path.is_active = :isActive', { isActive: true })
      .leftJoinAndSelect('path.sections', 'section')
      .leftJoinAndSelect('path.ratings', 'rating');

    // Filter by difficulty
    if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      query.andWhere('path.difficulty_level = :difficulty', { difficulty });
    }

    // Sort
    if (sort === 'newest') {
      query.orderBy('path.created_at', 'DESC');
    } else if (sort === 'rating') {
      query.orderBy('AVG(rating.rating)', 'DESC');
    } else {
      query.orderBy('path.display_order', 'ASC');
    }

    const paths = await query.getMany();

    // Calculate stats for each path
    const pathsWithStats = await Promise.all(
      paths.map(async (path) => {
        const totalSections = await this.sectionRepo.count({
          where: { path_id: path.path_id, is_active: true },
        });

        const totalLessons = await this.lessonRepo
          .createQueryBuilder('lesson')
          .innerJoin('lesson.section', 'section')
          .where('section.path_id = :pathId', { pathId: path.path_id })
          .andWhere('lesson.is_active = :isActive', { isActive: true })
          .getCount();

        const totalStudents = await this.pathProgressRepo.count({
          where: { path_id: path.path_id },
        });

        const avgRating = path.ratings.length
          ? path.ratings.reduce((sum, r) => sum + Number(r.rating), 0) / path.ratings.length
          : 0;

        return {
          pathId: path.path_id,
          pathName: path.path_name,
          description: path.description,
          imageUrl: path.image_url,
          difficultyLevel: path.difficulty_level,
          estimatedHours: path.estimated_hours,
          totalSections,
          totalLessons,
          totalStudents,
          rating: Number(avgRating.toFixed(1)),
          createdAt: path.created_at,
        };
      }),
    );

    return {
      success: true,
      data: pathsWithStats,
    };
  }

  async getPathDetail(pathId: number) {
    const path = await this.pathRepo.findOne({
      where: { path_id: pathId, is_active: true },
      relations: ['ratings'],
    });

    if (!path) {
      throw new NotFoundException('Learning path not found');
    }

    const totalSections = await this.sectionRepo.count({
      where: { path_id: pathId, is_active: true },
    });

    const totalStudents = await this.pathProgressRepo.count({
      where: { path_id: pathId },
    });

    const avgRating = path.ratings.length
      ? path.ratings.reduce((sum, r) => sum + Number(r.rating), 0) / path.ratings.length
      : 0;

    return {
      success: true,
      data: {
        pathId: path.path_id,
        pathName: path.path_name,
        description: path.description,
        imageUrl: path.image_url,
        difficultyLevel: path.difficulty_level,
        estimatedHours: path.estimated_hours,
        totalSections,
        totalStudents,
        rating: Number(avgRating.toFixed(1)),
        totalReviews: path.ratings.length,
        createdAt: path.created_at,
      },
    };
  }

  async getPathSections(pathId: number, userId: number) {
    const path = await this.pathRepo.findOne({
      where: { path_id: pathId, is_active: true },
    });

    if (!path) {
      throw new NotFoundException('Learning path not found');
    }

    const sections = await this.sectionRepo.find({
      where: { path_id: pathId, is_active: true },
      order: { display_order: 'ASC' },
    });

    // Get progress for each section
    const sectionsWithProgress = await Promise.all(
      sections.map(async (section) => {
        const progress = await this.sectionProgressRepo.findOne({
          where: { user_id: userId, section_id: section.section_id },
        });

        const totalLessons = await this.lessonRepo.count({
          where: { section_id: section.section_id, is_active: true },
        });

        return {
          sectionId: section.section_id,
          sectionName: section.section_name,
          description: section.description,
          displayOrder: section.display_order,
          totalLessons,
          progress: progress
            ? {
                completionPercentage: Number(progress.completion_percentage),
                isCompleted: progress.is_completed,
                completedAt: progress.completed_at,
              }
            : null,
        };
      }),
    );

    return {
      success: true,
      data: {
        pathId: path.path_id,
        pathName: path.path_name,
        sections: sectionsWithProgress,
      },
    };
  }

  async getPathProgress(pathId: number, userId: number) {
    const progress = await this.pathProgressRepo.findOne({
      where: { user_id: userId, path_id: pathId },
    });

    if (!progress) {
      return {
        success: true,
        data: {
          hasStarted: false,
          completionPercentage: 0,
          totalXpEarned: 0,
          isCompleted: false,
        },
      };
    }

    return {
      success: true,
      data: {
        hasStarted: true,
        completionPercentage: Number(progress.completion_percentage),
        totalXpEarned: progress.total_xp_earned,
        isCompleted: progress.is_completed,
        startedAt: progress.started_at,
        lastAccessed: progress.last_accessed,
        completedAt: progress.completed_at,
      },
    };
  }

  async startPath(pathId: number, userId: number) {
    // Check if path exists
    const path = await this.pathRepo.findOne({
      where: { path_id: pathId, is_active: true },
    });

    if (!path) {
      throw new NotFoundException('Learning path not found');
    }

    // Check if already started
    let progress = await this.pathProgressRepo.findOne({
      where: { user_id: userId, path_id: pathId },
    });

    if (progress) {
      // Update last accessed
      progress.last_accessed = new Date();
      await this.pathProgressRepo.save(progress);

      return {
        success: true,
        message: 'Continuing learning path',
        data: {
          progressId: progress.progress_id,
          completionPercentage: Number(progress.completion_percentage),
        },
      };
    }

    // Create new progress record
    progress = this.pathProgressRepo.create({
      user_id: userId,
      path_id: pathId,
      completion_percentage: 0,
      total_xp_earned: 0,
      is_completed: false,
    });

    await this.pathProgressRepo.save(progress);

    return {
      success: true,
      message: 'Started learning path successfully',
      data: {
        progressId: progress.progress_id,
        completionPercentage: 0,
      },
    };
  }
}