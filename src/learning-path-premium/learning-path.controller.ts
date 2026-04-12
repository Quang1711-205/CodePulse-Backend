import {
  Controller, Get, Post, Param, Query,
  Body, ParseIntPipe, HttpCode, HttpStatus, Logger,
} from '@nestjs/common';
import { LearningPathService }                         from './learning-path.service';
import { UpdateRoadmapDto, GetNextDto, GetLearningPathDto } from './dto/learning-path.dto';

/**
 * Learning Path Engine
 *
 * Flow sau onboarding + placement:
 *
 *  GET  /learning-path/:courseId?userId=x
 *       → Full roadmap: sections + status + badge + progress + next + summary
 *
 *  POST /learning-path/:courseId/update-roadmap
 *       → Adaptive update theo trigger (4 mức):
 *           exercise_submit  → nhẹ  (log score, detect at_risk)
 *           section_complete → trung bình (update status section đó)
 *           assessment       → mạnh (tổng hợp từ PlacementService)
 *           weekly_refresh   → refresh (decay strong → needs_review)
 *
 *  GET  /learning-path/:courseId/next?userId=x
 *       → Next recommended section
 *
 *  GET  /learning-path/:courseId/history?userId=x
 *       → Audit trail tất cả lần cập nhật roadmap
 */
@Controller('learning-path')
export class LearningPathController {
  private readonly logger = new Logger(LearningPathController.name);

  constructor(private readonly learningPathService: LearningPathService) {}

  // ── GET /learning-path/:courseId?userId=x ───────────────────────────
  // Full roadmap cho frontend render
  @Get(':courseId')
  getLearningPath(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.learningPathService.getLearningPath(courseId, userId);
  }

  // ── POST /learning-path/:courseId/update-roadmap ─────────────────────
  // Adaptive update — gọi sau mỗi trigger event
  @Post(':courseId/update-roadmap')
  @HttpCode(HttpStatus.OK)
  updateRoadmap(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: UpdateRoadmapDto,
  ) {
    this.logger.log(
      `[update] courseId=${courseId} userId=${dto.user_id} trigger=${dto.trigger}`,
    );
    return this.learningPathService.updateRoadmap(courseId, dto);
  }

  // ── GET /learning-path/:courseId/next?userId=x ──────────────────────
  // Gợi ý section tiếp theo
  @Get(':courseId/next')
  getNext(
    @Param('courseId',          ParseIntPipe) courseId        : number,
    @Query('userId',            ParseIntPipe) userId          : number,
    @Query('currentSectionId')               currentSectionId?: string,
    @Query('currentLessonId')                currentLessonId ?: string,
  ) {
    return this.learningPathService.getNext(
      courseId, userId,
      currentSectionId ? parseInt(currentSectionId) : undefined,
      currentLessonId  ? parseInt(currentLessonId)  : undefined,
    );
  }

  // ── GET /learning-path/:courseId/history?userId=x ───────────────────
  // Audit trail roadmap updates
  @Get(':courseId/history')
  getHistory(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.learningPathService.getUpdateHistory(courseId, userId);
  }
}