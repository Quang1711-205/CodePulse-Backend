import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../guards/jwt-auth.guards';
import { LearningPathsService } from './learning-paths.service';

@Controller('learning-paths')
export class LearningPathsController {
  constructor(private learningPathsService: LearningPathsService) {}

  // Lấy danh sách khóa học (có filter, sort)
  @Get()
  async getAllPaths(
    @Query('difficulty') difficulty?: string,
    @Query('sort') sort?: string,
  ) {
    return this.learningPathsService.getAllPaths(difficulty, sort);
  }

  // Lấy chi tiết 1 khóa học
  @Get(':pathId')
  async getPathDetail(@Param('pathId', ParseIntPipe) pathId: number) {
    return this.learningPathsService.getPathDetail(pathId);
  }

  // Lấy sections của khóa học (có progress nếu đã login)
  @Get(':pathId/sections')
  @UseGuards(JwtAuthGuard)
  async getPathSections(
    @Param('pathId', ParseIntPipe) pathId: number,
    @Request() req,
  ) {
    return this.learningPathsService.getPathSections(pathId, req.user.userId);
  }

  // Lấy tiến độ học của user trong path này
  @Get(':pathId/progress')
  @UseGuards(JwtAuthGuard)
  async getPathProgress(
    @Param('pathId', ParseIntPipe) pathId: number,
    @Request() req,
  ) {
    return this.learningPathsService.getPathProgress(pathId, req.user.userId);
  }

  // Bắt đầu học path (tạo progress record)
  @Post(':pathId/start')
  @UseGuards(JwtAuthGuard)
  async startPath(
    @Param('pathId', ParseIntPipe) pathId: number,
    @Request() req,
  ) {
    return this.learningPathsService.startPath(pathId, req.user.userId);
  }
}