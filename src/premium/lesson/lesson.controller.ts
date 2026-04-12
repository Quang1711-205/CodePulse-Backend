import {
  Controller, Get, Post, Param, Query, Body, Headers,
  ParseIntPipe, HttpCode, HttpStatus, Logger,
} from '@nestjs/common';
import { LessonService } from './lesson.service';
import {
  MarkViewedDto, CompleteLessonDto,
  MarkExerciseCompletedDto, SubmitExerciseDto, RunCodeDto,
} from './dto/lesson.dto';

@Controller('lesson')
export class LessonController {
  private readonly logger = new Logger(LessonController.name);

  constructor(private readonly lessonService: LessonService) {}

  // ── Static routes trước — tránh conflict với :lessonId ────────────────

  @Get('dashboard/:courseId')
  getDashboard(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.lessonService.getDashboard(courseId, userId);
  }

  @Get('by-section/:sectionId')
  getLessonsBySection(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Query('userId',    ParseIntPipe) userId   : number,
  ) {
    return this.lessonService.getLessonsBySection(sectionId, userId);
  }

  // ✅ MỚI: Lịch sử submit của 1 exercise
  @Get('exercise/:exerciseId/history')
  getExerciseHistory(
    @Param('exerciseId', ParseIntPipe) exerciseId: number,
    @Query('userId',     ParseIntPipe) userId    : number,
  ) {
    return this.lessonService.getExerciseHistory(exerciseId, userId);
  }

  @Post('exercise/run')
  @HttpCode(HttpStatus.OK)
  runCode(
    @Body() dto: RunCodeDto,
    @Headers('authorization') auth?: string,
  ) {
    const token = auth?.startsWith('Bearer ') ? auth.slice(7) : auth;
    return this.lessonService.runCode(dto, token);
  }

  @Post('exercise/submit')
  @HttpCode(HttpStatus.OK)
  submitExercise(
    @Body() dto: SubmitExerciseDto,
    @Headers('authorization') auth?: string,
  ) {
    const token = auth?.startsWith('Bearer ') ? auth.slice(7) : auth;
    this.logger.log(`[submit] userId=${dto.user_id} exerciseId=${dto.exercise_id}`);
    return this.lessonService.submitExercise(dto, token);
  }

  @Post('exercise/mark-completed')
  @HttpCode(HttpStatus.OK)
  markExerciseCompleted(@Body() dto: MarkExerciseCompletedDto) {
    this.logger.log(`[mark-completed] userId=${dto.user_id} exerciseId=${dto.exercise_id} pass=${dto.pass_percentage}%`);
    return this.lessonService.markExerciseCompleted(dto);
  }

  // ── Dynamic routes sau ────────────────────────────────────────────────

  @Get(':lessonId')
  getLessonDetail(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.lessonService.getLessonDetail(lessonId, userId);
  }

  @Post(':lessonId/viewed')
  @HttpCode(HttpStatus.OK)
  markViewed(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Body() dto: MarkViewedDto,
  ) {
    return this.lessonService.markTheoryViewed(lessonId, dto);
  }

  @Post(':lessonId/complete')
  @HttpCode(HttpStatus.OK)
  completeLesson(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Body() dto: CompleteLessonDto,
  ) {
    this.logger.log(`[complete] lessonId=${lessonId} userId=${dto.user_id}`);
    return this.lessonService.completeLesson(lessonId, dto);
  }
}