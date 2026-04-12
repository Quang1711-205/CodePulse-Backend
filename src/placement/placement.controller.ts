import {
  Controller, Get, Post, Param, Query, Body, Headers,
  ParseIntPipe, HttpCode, HttpStatus, Logger,
} from '@nestjs/common';
import { PlacementService }   from './placement.service';
import { CodeJudgeService }   from './code-judge.service';
import {
  SubmitPlacementDto, SkipPlacementDto, GetResultQueryDto,
} from './dto/placement.dto';

/**
 * Placement Test Module — tích hợp Express CodeJudge
 *
 * Flow:
 *  1. GET  /placement/:courseId?userId=x         → lấy đề + exercises
 *  2. POST /placement/:courseId/submit            → nộp bài → judge thật → cập nhật roadmap
 *  3. POST /placement/:courseId/skip              → bỏ qua → giữ roadmap từ onboarding
 *  4. GET  /placement/:courseId/result?userId=x   → xem lại kết quả + roadmap
 *  5. GET  /placement/:courseId/history?userId=x  → lịch sử các lần thi
 *  6. POST /placement/run                         → chạy thử code (không chấm test case)
 *  7. GET  /placement/judge/health                → kiểm tra Express judge còn sống không
 */
@Controller('placement')
export class PlacementController {
  private readonly logger = new Logger(PlacementController.name);

  constructor(
    private readonly placementService: PlacementService,
    private readonly judgeService    : CodeJudgeService,
  ) {}

  // ── POST /placement/run ─────────────────────────────────────────────
  // Chạy thử code với custom input (không chấm test case chính thức)
  // Dùng cho compiler playground trong giao diện làm bài
  @Post('run')
  @HttpCode(HttpStatus.OK)
  async runCode(
    @Body() body: { code: string; language: string; input?: string },
  ) {
    return this.judgeService.runCode(body.code, body.language, body.input ?? '');
  }

  // ── GET /placement/judge/health ─────────────────────────────────────
  // Kiểm tra Express judge server còn hoạt động không
  @Get('judge/health')
  async judgeHealth() {
    const alive = await this.judgeService.healthCheck();
    return {
      judge_server: alive ? 'online' : 'offline',
      message     : alive
        ? 'Compiler service đang hoạt động bình thường.'
        : 'Compiler service không phản hồi. Vui lòng thử lại sau.',
    };
  }

  // ── GET /placement/:courseId?userId=xxx ─────────────────────────────
  @Get(':courseId')
  getPlacementTest(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.placementService.getPlacementTest(courseId, userId);
  }

  // ── POST /placement/:courseId/submit ────────────────────────────────
  // Authorization header được forward xuống CodeJudgeService
  @Post(':courseId/submit')
  @HttpCode(HttpStatus.OK)
  submitPlacement(
    @Param('courseId', ParseIntPipe) courseId : number,
    @Body()                          dto      : SubmitPlacementDto,
    @Headers('authorization')        authHeader?: string,
  ) {
    // Tách "Bearer <token>" → lấy <token>
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    this.logger.log(
      `[submit] courseId=${courseId} userId=${dto.user_id} ` +
      `answers=${dto.answers.length} timeSec=${dto.total_time_sec ?? '?'} tokenPresent=${!!token}`,
    );
    return this.placementService.submitPlacement(courseId, dto, token);
  }

  // ── POST /placement/:courseId/skip ──────────────────────────────────
  @Post(':courseId/skip')
  @HttpCode(HttpStatus.OK)
  skipPlacement(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: SkipPlacementDto,
  ) {
    this.logger.log(`[skip] courseId=${courseId} userId=${dto.user_id}`);
    return this.placementService.skipPlacement(courseId, dto);
  }

  // ── GET /placement/:courseId/result?userId=x&resultId=y ─────────────
  @Get(':courseId/result')
  getResult(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query() query: GetResultQueryDto,
  ) {
    return this.placementService.getResult(courseId, query.user_id, query.result_id);
  }

  // ── GET /placement/:courseId/history?userId=x ───────────────────────
  @Get(':courseId/history')
  getHistory(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId',   ParseIntPipe) userId  : number,
  ) {
    return this.placementService.getHistory(courseId, userId);
  }
}