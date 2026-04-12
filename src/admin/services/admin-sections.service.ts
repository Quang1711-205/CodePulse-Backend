import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PathSection } from 'src/entities/path-sections.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Lesson } from 'src/entities/lesson.entity';

@Injectable()
export class AdminSectionsService {
  constructor(
    @InjectRepository(PathSection)
    private sectionRepo: Repository<PathSection>,
    @InjectRepository(LearningPath)
    private pathRepo: Repository<LearningPath>,
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
  ) {}

  /**
   * Tạo section mới
   */
  async createSection(dto: {
    pathId: number;
    sectionName: string;
    description?: string;
    displayOrder?: number;
  }) {
    // Kiểm tra path tồn tại
    const path = await this.pathRepo.findOne({
      where: { path_id: dto.pathId, is_active: true },
    });

    if (!path) {
      throw new NotFoundException(`Không tìm thấy lộ trình với ID ${dto.pathId}`);
    }

    // Nếu không có displayOrder, lấy max + 1
    let displayOrder = dto.displayOrder;
    if (!displayOrder) {
      const maxOrder = await this.sectionRepo
        .createQueryBuilder('section')
        .select('MAX(section.display_order)', 'max')
        .where('section.path_id = :pathId', { pathId: dto.pathId })
        .getRawOne();
      displayOrder = (maxOrder.max || 0) + 1;
    }

    const section = this.sectionRepo.create({
      path_id: dto.pathId,
      section_name: dto.sectionName,
      description: dto.description,
      display_order: displayOrder,
      is_active: true,
    });

    await this.sectionRepo.save(section);

    return {
      success: true,
      message: 'Tạo section thành công',
      data: section,
    };
  }

  /**
   * Lấy danh sách sections (có filter theo path_id)
   */
  async getAllSections(
    pathId?: string,
    page: number = 1,
    limit: number = 50,
  ) {
    const skip = (page - 1) * limit;
    const where: any = { is_active: true };
    if (pathId) {
      where.path_id = parseInt(pathId, 10); // ✅ parse thủ công
    }

    const [sections, total] = await this.sectionRepo.findAndCount({
      where,
      skip,
      take: limit,
      order: { display_order: 'ASC', created_at: 'DESC' },
      relations: ['path'],
    });

    // Lấy số lượng lessons cho mỗi section
    const sectionsWithStats = await Promise.all(
      sections.map(async (section) => {
        const lessonsCount = await this.lessonRepo.count({
          where: { section_id: section.section_id, is_active: true },
        });

        return {
          section_id: section.section_id,
          section_name: section.section_name,
          description: section.description,
          display_order: section.display_order,
          is_active: section.is_active,
          path: section.path ? {
            path_id: section.path.path_id,
            path_name: section.path.path_name,
          } : null,
          lessons_count: lessonsCount,
          created_at: section.created_at,
        };
      }),
    );

    return {
      success: true,
      data: sectionsWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Lấy chi tiết section + danh sách lessons
   */
  async getSectionById(sectionId: number) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
      relations: ['path'],
    });

    if (!section) {
      throw new NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
    }

    // Lấy danh sách lessons thuộc section
    const lessons = await this.lessonRepo.find({
      where: { section_id: sectionId, is_active: true },
      order: { display_order: 'ASC' },
    });

    return {
      success: true,
      data: {
        ...section,
        lessons,
        lessons_count: lessons.length,
      },
    };
  }

  /**
   * Cập nhật section
   */
  async updateSection(
    sectionId: number,
    dto: {
      sectionName?: string;
      description?: string;
      displayOrder?: number;
      isActive?: boolean;
    },
  ) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
    });

    if (!section) {
      throw new NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
    }

    const updateData: any = {};
    if (dto.sectionName !== undefined) updateData.section_name = dto.sectionName;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.displayOrder !== undefined) updateData.display_order = dto.displayOrder;
    if (dto.isActive !== undefined) updateData.is_active = dto.isActive;

    await this.sectionRepo.update(sectionId, updateData);

    const updatedSection = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
    });

    return {
      success: true,
      message: 'Cập nhật section thành công',
      data: updatedSection,
    };
  }

  /**
   * Xóa section (soft delete)
   */
  async deleteSection(sectionId: number) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
    });

    if (!section) {
      throw new NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
    }

    // Kiểm tra xem section có lessons không
    const lessonsCount = await this.lessonRepo.count({
      where: { section_id: sectionId, is_active: true },
    });

    if (lessonsCount > 0) {
      throw new BadRequestException(
        `Không thể xóa section vì có ${lessonsCount} bài học. Vui lòng xóa hoặc chuyển các bài học trước.`,
      );
    }

    await this.sectionRepo.update(sectionId, { is_active: false });

    return {
      success: true,
      message: 'Xóa section thành công',
    };
  }

  /**
   * Cập nhật thứ tự hiển thị
   */
  async updateSectionOrder(sectionId: number, newOrder: number) {
    const section = await this.sectionRepo.findOne({
      where: { section_id: sectionId },
    });

    if (!section) {
      throw new NotFoundException(`Không tìm thấy section với ID ${sectionId}`);
    }

    await this.sectionRepo.update(sectionId, { display_order: newOrder });

    return {
      success: true,
      message: 'Cập nhật thứ tự thành công',
    };
  }

  /**
   * Lấy tất cả sections của một course (không phân trang)
   */
  async getSectionsByCourse(pathId: number) {
    const sections = await this.sectionRepo.find({
      where: { path_id: pathId, is_active: true },
      order: { display_order: 'ASC' },
    });

    const sectionsWithLessons = await Promise.all(
      sections.map(async (section) => {
        const lessons = await this.lessonRepo.find({
          where: { section_id: section.section_id, is_active: true },
          order: { display_order: 'ASC' },
          select: ['lesson_id', 'lesson_title', 'display_order', 'estimated_minutes', 'xp_reward'],
        });

        return {
          ...section,
          lessons,
          lessons_count: lessons.length,
        };
      }),
    );

    return {
      success: true,
      data: sectionsWithLessons,
    };
  }
}