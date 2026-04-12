import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
// import { LearningPath } from '../../learning-paths/entities/learning-path.entity';
// import { PathSection } from '../../path-sections/entities/path-section.entity';
// import { Lesson } from '../../lessons/entities/lesson.entity';
// import { UserPathProgress } from '../../user-progress/entities/user-path-progress.entity';

import { LearningPath } from 'src/entities/learning-path.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';

@Injectable()
export class AdminCoursesService {
  constructor(
    @InjectRepository(LearningPath)
    private learningPathRepository: Repository<LearningPath>,
    @InjectRepository(PathSection)
    private pathSectionRepository: Repository<PathSection>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepository: Repository<UserPathProgress>,
  ) {}

  async getAllCourses(
    page: number,
    limit: number,
    difficulty?: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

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

    const coursesWithStats = await Promise.all(
      courses.map(async (course) => {
        const [totalSections, totalLessons, enrolledUsers, completedUsers] =
          await Promise.all([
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
          completionRate:
            enrolledUsers > 0 ? ((completedUsers / enrolledUsers) * 100).toFixed(2) : 0,
          createdAt: course.created_at,
        };
      }),
    );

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

  async getCourseDetail(pathId: number) {
    const course = await this.learningPathRepository.findOne({
      where: { path_id: pathId },
    });
    if (!course) throw new NotFoundException('Course not found');

    const sections = await this.pathSectionRepository.find({
      where: { path_id: pathId, is_active: true },
      order: { display_order: 'ASC' },
    });

    const sectionsWithLessons = await Promise.all(
      sections.map(async (section) => {
        const lessons = await this.lessonRepository.find({
          where: { section_id: section.section_id, is_active: true },
          order: { display_order: 'ASC' },
        });
        return { ...section, lessons };
      }),
    );

    // ✅ Thêm: tính stats giống getAllCourses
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
        // ✅ Thêm các field này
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

  async getCourseStatistics(pathId: number) {
    const course = await this.learningPathRepository.findOne({
      where: { path_id: pathId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const [enrolledUsers, completedUsers, inProgressUsers, averageCompletion] =
      await Promise.all([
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
      .select(
        "CASE " +
          "WHEN completion_percentage < 25 THEN '0-25%' " +
          "WHEN completion_percentage < 50 THEN '25-50%' " +
          "WHEN completion_percentage < 75 THEN '50-75%' " +
          "ELSE '75-100%' END",
        'range_label',   // ✅ tham số thứ 2 của .select() = alias
      )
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
          dropoutRate:
            enrolledUsers > 0
              ? (((enrolledUsers - completedUsers - inProgressUsers) / enrolledUsers) * 100).toFixed(2)
              : 0,
        },
        performance: {
          averageCompletion: parseFloat(averageCompletion?.avg || 0).toFixed(2),
          completionRate:
            enrolledUsers > 0 ? ((completedUsers / enrolledUsers) * 100).toFixed(2) : 0,
        },
        distribution: completionDistribution.map((d) => ({
          range: d.range,
          count: parseInt(d.count),
        })),
      },
    };
  }

  async getCourseStudents(pathId: number, page: number, limit: number) {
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

  async createCourse(courseData: any) {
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

  async updateCourse(pathId: number, courseData: any) {
    const course = await this.learningPathRepository.findOne({
      where: { path_id: pathId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    await this.learningPathRepository.update(pathId, courseData);

    return {
      success: true,
      message: 'Course updated successfully',
    };
  }

  async updateCourseStatus(pathId: number, isActive: boolean) {
    const course = await this.learningPathRepository.findOne({
      where: { path_id: pathId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    await this.learningPathRepository.update(pathId, { is_active: isActive });

    return {
      success: true,
      message: `Course ${isActive ? 'activated' : 'deactivated'} successfully`,
    };
  }

  async deleteCourse(pathId: number) {
    const course = await this.learningPathRepository.findOne({
      where: { path_id: pathId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Soft delete
    await this.learningPathRepository.update(pathId, { is_active: false });

    return {
      success: true,
      message: 'Course deleted successfully',
    };
  }
}