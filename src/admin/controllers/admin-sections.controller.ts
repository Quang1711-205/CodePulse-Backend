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
import { AdminSectionsService } from '../services/admin-sections.service';

@Controller('/admin/sections')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminSectionsController {
  constructor(private readonly sectionsService: AdminSectionsService) {}

  /**
   * POST /admin/sections
   * Tạo section mới
   */
  @Post()
  async createSection(
    @Body()
    body: {
      pathId: number;
      sectionName: string;
      description?: string;
      displayOrder?: number;
    },
  ) {
    return this.sectionsService.createSection(body);
  }

  /**
   * GET /admin/sections
   * Lấy danh sách sections
   */
  @Get()
  async getAllSections(
    @Query('pathId') pathId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.sectionsService.getAllSections(pathId, page, limit);
  }

  /**
   * GET /admin/sections/:id
   * Lấy chi tiết section
   */
  @Get(':id')
  async getSectionById(@Param('id', ParseIntPipe) id: number) {
    return this.sectionsService.getSectionById(id);
  }

  /**
   * GET /admin/sections/by-course/:courseId
   * Lấy tất cả sections của một course
   */
  @Get('by-course/:courseId')
  async getSectionsByCourse(@Param('courseId', ParseIntPipe) courseId: number) {
    return this.sectionsService.getSectionsByCourse(courseId);
  }

  /**
   * PUT /admin/sections/:id
   * Cập nhật section
   */
  @Put(':id')
  async updateSection(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      sectionName?: string;
      description?: string;
      displayOrder?: number;
      isActive?: boolean;
    },
  ) {
    return this.sectionsService.updateSection(id, body);
  }

  /**
   * DELETE /admin/sections/:id
   * Xóa section
   */
  @Delete(':id')
  async deleteSection(@Param('id', ParseIntPipe) id: number) {
    return this.sectionsService.deleteSection(id);
  }

  /**
   * PUT /admin/sections/:id/order
   * Cập nhật thứ tự
   */
  @Put(':id/order')
  async updateSectionOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body('order', ParseIntPipe) order: number,
  ) {
    return this.sectionsService.updateSectionOrder(id, order);
  }
}