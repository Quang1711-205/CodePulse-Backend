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
import { AdminCoursesService } from '../services/admin-courses.service';

@Controller('/admin/courses')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminCoursesController {
  constructor(private readonly coursesService: AdminCoursesService) {}

  @Get()
  async getAllCourses(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('difficulty') difficulty?: string,
    @Query('status') status?: string,
  ) {
    return this.coursesService.getAllCourses(page, limit, difficulty, status);
  }

  @Get(':id')
  async getCourseDetail(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.getCourseDetail(id);
  }

  @Get(':id/statistics')
  async getCourseStatistics(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.getCourseStatistics(id);
  }

  @Get(':id/students')
  async getCourseStudents(
    @Param('id', ParseIntPipe) id: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.coursesService.getCourseStudents(id, page, limit);
  }

  @Post()
  async createCourse(@Body() courseData: any) {
    return this.coursesService.createCourse(courseData);
  }

  @Put(':id')
  async updateCourse(
    @Param('id', ParseIntPipe) id: number,
    @Body() courseData: any,
  ) {
    return this.coursesService.updateCourse(id, courseData);
  }

  @Put(':id/status')
  async updateCourseStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive: boolean,
  ) {
    return this.coursesService.updateCourseStatus(id, isActive);
  }

  @Delete(':id')
  async deleteCourse(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.deleteCourse(id);
  }
}