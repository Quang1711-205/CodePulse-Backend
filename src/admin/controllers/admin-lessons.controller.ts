import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminLessonsService } from '../services/admin-lessons.service';

@Controller('/admin/lessons')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminLessonsController {
  constructor(private readonly lessonsService: AdminLessonsService) {}

  /**
   * POST /admin/lessons
   * Tạo lesson mới
   */
  @Post()
  async createLesson(
    @Body()
    body: {
      sectionId: number;
      lessonTitle: string;
      lessonContent: string;
      estimatedMinutes?: number;
      xpReward?: number;
      displayOrder?: number;
    },
  ) {
    return this.lessonsService.createLesson(body);
  }

  /**
   * GET /admin/lessons
   * Lấy danh sách lessons
   */
  @Get()
  async getAllLessons(
   @Query('sectionId', new DefaultValuePipe(undefined), new ParseIntPipe({ optional: true }))
      sectionId?: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.lessonsService.getAllLessons(sectionId, page, limit);
  }

  /**
   * GET /admin/lessons/:id
   * Lấy chi tiết lesson
   */
  @Get(':id')
  async getLessonById(@Param('id', ParseIntPipe) id: number) {
    return this.lessonsService.getLessonById(id);
  }

  /**
   * GET /admin/lessons/by-section/:sectionId
   * Lấy tất cả lessons của một section
   */
  @Get('by-section/:sectionId')
  async getLessonsBySection(@Param('sectionId', ParseIntPipe) sectionId: number) {
    return this.lessonsService.getLessonsBySection(sectionId);
  }

  /**
   * GET /admin/lessons/search
   * Tìm kiếm lessons
   */
  @Get('search')
  async searchLessons(
    @Query('keyword') keyword: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.lessonsService.searchLessons(keyword, limit);
  }

  /**
   * PUT /admin/lessons/:id
   * Cập nhật lesson
   */
  @Put(':id')
  async updateLesson(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      lessonTitle?: string;
      lessonContent?: string;
      estimatedMinutes?: number;
      xpReward?: number;
      displayOrder?: number;
      isActive?: boolean;
    },
  ) {
    return this.lessonsService.updateLesson(id, body);
  }

  /**
   * DELETE /admin/lessons/:id
   * Xóa lesson
   */
  @Delete(':id')
  async deleteLesson(@Param('id', ParseIntPipe) id: number) {
    return this.lessonsService.deleteLesson(id);
  }

  /**
   * PUT /admin/lessons/:id/order
   * Cập nhật thứ tự
   */
  @Put(':id/order')
  async updateLessonOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body('order', ParseIntPipe) order: number,
  ) {
    return this.lessonsService.updateLessonOrder(id, order);
  }
}