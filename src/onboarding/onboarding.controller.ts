import {
  Controller, Get, Post, Param, Query,
  Body, ParseIntPipe, HttpCode, HttpStatus, Logger,
} from '@nestjs/common';
import { OnboardingService }   from './onboarding.service';
import { SubmitOnboardingDto } from './dto/onboarding.dto';

// All routes: /api/onboarding/...
@Controller('onboarding')
export class OnboardingController {
  private readonly logger = new Logger(OnboardingController.name);

  constructor(private readonly onboardingService: OnboardingService) {}

  // ── GET /api/onboarding/:courseId/questions ───────────────────
  // Lấy toàn bộ câu hỏi + đáp án quiz
  @Get(':courseId/questions')
  getQuestions(@Param('courseId', ParseIntPipe) courseId: number) {
    return this.onboardingService.getQuestions(courseId);
  }

  // ── GET /api/onboarding/:courseId/status?userId=xxx ───────────
  // Kiểm tra user đã làm quiz chưa, có roadmap chưa
  @Get(':courseId/status')
  getStatus(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId', ParseIntPipe)   userId  : number,
  ) {
    return this.onboardingService.getOnboardingStatus(userId, courseId);
  }

  // ── POST /api/onboarding/:courseId/submit ─────────────────────
  // Submit quiz → tạo/cập nhật roadmap tạm
  @Post(':courseId/submit')
  @HttpCode(HttpStatus.OK)
  submitQuiz(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: SubmitOnboardingDto,
  ) {
    this.logger.log(`[submit] courseId=${courseId} userId=${dto.user_id} knowledge=${JSON.stringify(dto.knowledge)}`);
    return this.onboardingService.submitQuiz(courseId, dto);
  }

  // ── GET /api/onboarding/:courseId/roadmap?userId=xxx ──────────
  // Lấy roadmap hiện tại (dùng sau submit hoặc khi quay lại)
  @Get(':courseId/roadmap')
  getRoadmap(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query('userId', ParseIntPipe)   userId  : number,
  ) {
    return this.onboardingService.getRoadmap(userId, courseId);
  }

  // ── POST /api/onboarding/:courseId/confirm ────────────────────
  // User bấm "Xác nhận lộ trình"
  // → trả về next_steps: link học hoặc placement test
  @Post(':courseId/confirm')
  @HttpCode(HttpStatus.OK)
  confirmRoadmap(
    @Param('courseId', ParseIntPipe) courseId      : number,
    @Body('user_id', ParseIntPipe)   userId        : number,
    @Body('skip_placement')          skipPlacement : boolean,
  ) {
    return this.onboardingService.confirmRoadmap(userId, courseId, skipPlacement);
  }
}