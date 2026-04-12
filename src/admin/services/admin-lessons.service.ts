import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Lesson } from 'src/entities/lesson.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Exercise } from 'src/entities/exercise.entity';

@Injectable()
export class AdminLessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
    @InjectRepository(PathSection)
    private sectionRepo: Repository<PathSection>,
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
  ) {}

  /**
   * Tạo lesson mới
   */
  async createLesson(dto: {
    sectionId: number;
    lessonTitle: string;
    lessonContent: string;
    estimatedMinutes?: number;
    xpReward?: number;
    displayOrder?: number;
  }) {
    // Kiểm tra section tồn tại
    const section = await this.sectionRepo.findOne({
      where: { section_id: dto.sectionId, is_active: true },
    });

    if (!section) {
      throw new NotFoundException(`Không tìm thấy section với ID ${dto.sectionId}`);
    }

    // Nếu không có displayOrder, lấy max + 1
    let displayOrder = dto.displayOrder;
    if (!displayOrder) {
      const maxOrder = await this.lessonRepo
        .createQueryBuilder('lesson')
        .select('MAX(lesson.display_order)', 'max')
        .where('lesson.section_id = :sectionId', { sectionId: dto.sectionId })
        .getRawOne();
      displayOrder = (maxOrder.max || 0) + 1;
    }

    const lesson = this.lessonRepo.create({
      section_id: dto.sectionId,
      lesson_title: dto.lessonTitle,
      lesson_content: dto.lessonContent,
      estimated_minutes: dto.estimatedMinutes || 15,
      xp_reward: dto.xpReward || 10,
      display_order: displayOrder,
      is_active: true,
    });

    await this.lessonRepo.save(lesson);

    return {
      success: true,
      message: 'Tạo bài học thành công',
      data: lesson,
    };
  }

  /**
   * Lấy danh sách lessons (có filter theo section_id)
   */
  async getAllLessons(
    sectionId?: number,
    page: number = 1,
    limit: number = 50,
  ) {
    const skip = (page - 1) * limit;
    const where: any = { is_active: true };

    if (sectionId) {
      where.section_id = sectionId;
    }

    const [lessons, total] = await this.lessonRepo.findAndCount({
      where,
      skip,
      take: limit,
      order: { display_order: 'ASC', created_at: 'DESC' },
      relations: ['section', 'section.path'],
    });

    // Lấy số lượng exercises cho mỗi lesson
    const lessonsWithStats = await Promise.all(
      lessons.map(async (lesson) => {
        const exercisesCount = await this.exerciseRepo.count({
          where: { lesson_id: lesson.lesson_id, is_active: true },
        });

        return {
          lesson_id: lesson.lesson_id,
          lesson_title: lesson.lesson_title,
          lesson_content: lesson.lesson_content?.substring(0, 200) + '...', // Preview
          estimated_minutes: lesson.estimated_minutes,
          xp_reward: lesson.xp_reward,
          display_order: lesson.display_order,
          is_active: lesson.is_active,
          section: lesson.section ? {
            section_id: lesson.section.section_id,
            section_name: lesson.section.section_name,
            path_name: lesson.section.path?.path_name,
          } : null,
          exercises_count: exercisesCount,
          created_at: lesson.created_at,
        };
      }),
    );

    return {
      success: true,
      data: lessonsWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Lấy chi tiết lesson + danh sách exercises
   */
  async getLessonById(lessonId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
      relations: ['section', 'section.path'],
    });

    if (!lesson) {
      throw new NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
    }

    // Lấy danh sách exercises thuộc lesson
    const exercises = await this.exerciseRepo.find({
      where: { lesson_id: lessonId, is_active: true },
      order: { display_order: 'ASC' },
      select: [
        'exercise_id',
        'exercise_title',
        'difficulty',
        'xp_reward',
        'display_order',
        'is_active',
      ],
    });

    return {
      success: true,
      data: {
        ...lesson,
        exercises,
        exercises_count: exercises.length,
      },
    };
  }

  /**
   * Cập nhật lesson
   */
  async updateLesson(
    lessonId: number,
    dto: {
      lessonTitle?: string;
      lessonContent?: string;
      estimatedMinutes?: number;
      xpReward?: number;
      displayOrder?: number;
      isActive?: boolean;
    },
  ) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
    }

    const updateData: any = {};
    if (dto.lessonTitle !== undefined) updateData.lesson_title = dto.lessonTitle;
    if (dto.lessonContent !== undefined) updateData.lesson_content = dto.lessonContent;
    if (dto.estimatedMinutes !== undefined) updateData.estimated_minutes = dto.estimatedMinutes;
    if (dto.xpReward !== undefined) updateData.xp_reward = dto.xpReward;
    if (dto.displayOrder !== undefined) updateData.display_order = dto.displayOrder;
    if (dto.isActive !== undefined) updateData.is_active = dto.isActive;

    await this.lessonRepo.update(lessonId, updateData);

    const updatedLesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    return {
      success: true,
      message: 'Cập nhật bài học thành công',
      data: updatedLesson,
    };
  }

  /**
   * Xóa lesson (soft delete)
   */
  async deleteLesson(lessonId: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
    }

    // Kiểm tra xem lesson có exercises không
    const exercisesCount = await this.exerciseRepo.count({
      where: { lesson_id: lessonId, is_active: true },
    });

    if (exercisesCount > 0) {
      throw new BadRequestException(
        `Không thể xóa bài học vì có ${exercisesCount} bài tập. Vui lòng xóa hoặc chuyển các bài tập trước.`,
      );
    }

    await this.lessonRepo.update(lessonId, { is_active: false });

    return {
      success: true,
      message: 'Xóa bài học thành công',
    };
  }

  /**
   * Cập nhật thứ tự hiển thị
   */
  async updateLessonOrder(lessonId: number, newOrder: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { lesson_id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException(`Không tìm thấy bài học với ID ${lessonId}`);
    }

    await this.lessonRepo.update(lessonId, { display_order: newOrder });

    return {
      success: true,
      message: 'Cập nhật thứ tự thành công',
    };
  }

  /**
   * Lấy tất cả lessons của một section (không phân trang)
   */
  async getLessonsBySection(sectionId: number) {
    const lessons = await this.lessonRepo.find({
      where: { section_id: sectionId, is_active: true },
      order: { display_order: 'ASC' },
    });

    const lessonsWithExercises = await Promise.all(
      lessons.map(async (lesson) => {
        const exercises = await this.exerciseRepo.find({
          where: { lesson_id: lesson.lesson_id, is_active: true },
          order: { display_order: 'ASC' },
          select: ['exercise_id', 'exercise_title', 'difficulty', 'xp_reward'],
        });

        return {
          ...lesson,
          exercises,
          exercises_count: exercises.length,
        };
      }),
    );

    return {
      success: true,
      data: lessonsWithExercises,
    };
  }

  /**
   * Tìm kiếm lessons theo từ khóa
   */
  async searchLessons(keyword: string, limit: number = 20) {
    const lessons = await this.lessonRepo
      .createQueryBuilder('lesson')
      .leftJoinAndSelect('lesson.section', 'section')
      .where('lesson.lesson_title LIKE :keyword', { keyword: `%${keyword}%` })
      .orWhere('lesson.lesson_content LIKE :keyword', { keyword: `%${keyword}%` })
      .andWhere('lesson.is_active = :isActive', { isActive: true })
      .orderBy('lesson.created_at', 'DESC')
      .take(limit)
      .getMany();

    return {
      success: true,
      data: lessons.map(lesson => ({
        lesson_id: lesson.lesson_id,
        lesson_title: lesson.lesson_title,
        section_name: lesson.section?.section_name,
        estimated_minutes: lesson.estimated_minutes,
        xp_reward: lesson.xp_reward,
      })),
    };
  }
}