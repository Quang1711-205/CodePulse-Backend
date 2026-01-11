import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guards';
import { LessonsService } from './lessons.service';

@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  // Lấy danh sách lessons trong 1 section
  @Get('sections/:sectionId')
  @UseGuards(JwtAuthGuard)
  async getLessonsBySection(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Request() req,
  ) {
    return this.lessonsService.getLessonsBySection(sectionId, req.user.userId);
  }

  // Lấy chi tiết 1 lesson (content + exercises + quizzes)
  @Get(':lessonId')
  @UseGuards(JwtAuthGuard)
  async getLessonDetail(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.getLessonDetail(lessonId, req.user.userId);
  }

  // Lấy nội dung lý thuyết của lesson (tab "Nội dung bài học")
  @Get(':lessonId/content')
  @UseGuards(JwtAuthGuard)
  async getLessonContent(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.getLessonContent(lessonId, req.user.userId);
  }

  // Lấy danh sách exercises trong lesson (tab "Bài tập")
  @Get(':lessonId/exercises')
  @UseGuards(JwtAuthGuard)
  async getLessonExercises(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.getLessonExercises(lessonId, req.user.userId);
  }

  // Lấy tiến độ học của user trong lesson
  @Get(':lessonId/progress')
  @UseGuards(JwtAuthGuard)
  async getLessonProgress(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.getLessonProgress(lessonId, req.user.userId);
  }

  // Bắt đầu học lesson (tạo progress record)
  @Post(':lessonId/start')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async startLesson(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.startLesson(lessonId, req.user.userId);
  }

  // Đánh dấu đã xem lý thuyết
  @Post(':lessonId/mark-theory-viewed')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async markTheoryViewed(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req,
  ) {
    return this.lessonsService.markTheoryViewed(lessonId, req.user.userId);
  }

  // Lấy lesson kế tiếp
  @Get(':lessonId/next')
  @UseGuards(JwtAuthGuard)
  async getNextLesson(
    @Param('lessonId', ParseIntPipe) lessonId: number,
  ) {
    return this.lessonsService.getNextLesson(lessonId);
  }

  // Lấy lesson trước đó
  @Get(':lessonId/previous')
  @UseGuards(JwtAuthGuard)
  async getPreviousLesson(
    @Param('lessonId', ParseIntPipe) lessonId: number,
  ) {
    return this.lessonsService.getPreviousLesson(lessonId);
  }
}