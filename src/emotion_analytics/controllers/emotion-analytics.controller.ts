import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EmotionAnalyticsService } from '../services/emotion-analytics.service';
import { EmotionAiService, KeystrokeData } from '../services/emotion-ai.service';
// import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
// import { CurrentUser } from '@/common/decorators/current-user.decorator';

// DTOs
export class StartSessionDto {
  userId: string;
  exerciseId: string;
  deviceType?: string;
  browser?: string;
}

export class IngestSnapshotDto {
  sessionId: string;
  aiResult: any; // AI prediction response
  bufferSize?: number;
}

export class ProcessKeystrokeDto {
  sessionId: string;
  keystroke: KeystrokeData;
}

@ApiTags('Emotion Analytics')
@Controller('emotion-analytics')
// @UseGuards(JwtAuthGuard) // Uncomment khi có auth
// @ApiBearerAuth()
export class EmotionAnalyticsController {
  constructor(
    private readonly analyticsService: EmotionAnalyticsService,
    private readonly aiService: EmotionAiService,
  ) {}

  /**
   * START SESSION
   * POST /emotion-analytics/sessions/start
   */
  @Post('sessions/start')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Bắt đầu phiên làm bài với emotion tracking' })
  @ApiResponse({ status: 201, description: 'Session created' })
  async startSession(
    @Body() dto: StartSessionDto,
    // @CurrentUser() user: any, // Uncomment khi có auth
  ) {
    return this.analyticsService.startSession(dto);
  }

  /**
   * INGEST SNAPSHOT (Manual)
   * POST /emotion-analytics/snapshots/ingest
   * Frontend tự call AI, rồi gửi kết quả lên BE
   */
  @Post('snapshots/ingest')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Lưu kết quả phân tích AI vào snapshot' })
  async ingestSnapshot(@Body() dto: IngestSnapshotDto) {
    return this.analyticsService.ingestSnapshot(
      dto.sessionId,
      dto.aiResult,
      dto.bufferSize,
    );
  }

  @Post('snapshots/ingest-batch')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Lưu nhiều snapshots cùng lúc (batch)' })
    async ingestSnapshotBatch(
    @Body() dto: { sessionId: string; aiResults: any[] },
    ) {
    return this.analyticsService.ingestSnapshotBatch(
        dto.sessionId,
        dto.aiResults,
    );
    }

  /**
   * PROCESS KEYSTROKE (Auto ingest)
   * POST /emotion-analytics/keystrokes/process
   * Frontend gửi keystroke → BE gọi AI → BE tự động lưu
   */
  @Post('keystrokes/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xử lý keystroke và tự động lưu snapshot' })
  async processKeystroke(@Body() dto: ProcessKeystrokeDto) {
    return this.analyticsService.processKeystroke(dto);
  }

  /**
   * END SESSION & SUMMARIZE
   * POST /emotion-analytics/sessions/:sessionId/end
   */
  @Post('sessions/:sessionId/end')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kết thúc phiên và tạo summary' })
  async endSession(@Param('sessionId') sessionId: string) {
    return this.analyticsService.endSessionAndSummarize(sessionId);
  }

  /**
   * ABANDON SESSION
   * POST /emotion-analytics/sessions/:sessionId/abandon
   */
  @Post('sessions/:sessionId/abandon')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu session bị bỏ dở' })
  async abandonSession(@Param('sessionId') sessionId: string) {
    return this.analyticsService.abandonSession(sessionId);
  }

  /**
   * GET SESSION DETAIL
   * GET /emotion-analytics/sessions/:sessionId
   */
  @Get('sessions/:sessionId')
  @ApiOperation({ summary: 'Lấy chi tiết session với summary' })
  async getSessionDetail(@Param('sessionId') sessionId: string) {
    return this.analyticsService.getSessionDetail(sessionId);
  }

  /**
   * GET USER DASHBOARD
   * GET /emotion-analytics/users/:userId/dashboard
   */
  @Get('users/:userId/dashboard')
  @ApiOperation({ summary: 'Lấy stats tổng hợp của user' })
  async getUserDashboard(
    @Param('userId') userId: string,
    @Query('timeRange') timeRange?: 'week' | 'month' | 'all',
  ) {
    return this.analyticsService.getUserDashboardStats(
      userId,
      timeRange || 'week',
    );
  }

  /**
   * HEALTH CHECK
   * GET /emotion-analytics/health
   */
  @Get('health')
  @ApiOperation({ summary: 'Kiểm tra health của service và AI' })
  async healthCheck() {
    return this.analyticsService.healthCheck();
  }

  /**
   * AI SERVICE PROXY (Optional - cho testing)
   */
  @Post('ai/predict-keystrokes')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[TEST] Gọi trực tiếp AI prediction' })
  async testAiPrediction(@Body() keystrokes: KeystrokeData[]) {
    return this.aiService.predictFromKeystrokes(keystrokes);
  }

  @Post('ai/reset-buffer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[TEST] Reset AI buffer' })
  async resetAiBuffer() {
    await this.aiService.resetBuffer();
    return { success: true, message: 'AI buffer reset' };
  }

    @Get('sessions/:sessionId/snapshots')
    @ApiOperation({ summary: 'Lấy danh sách snapshots của session' })
    async getSessionSnapshots(
        @Param('sessionId') sessionId: string,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
    ) {
        return this.analyticsService.getSessionSnapshots(sessionId, {
            limit: limit ? Number(limit) : 100,
            offset: offset ? Number(offset) : 0,
        });
    }
}