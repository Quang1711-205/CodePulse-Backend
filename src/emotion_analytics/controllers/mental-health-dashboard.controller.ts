import { Controller, Get, Param, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MentalHealthDashboardService } from '../services/mental-health-dashboard.service';
import { EmotionSummaryService } from '../services/emotion-summary.service';
import { RiskProfileService } from '../services/Risk-profile.service';

@ApiTags('Mental Health Dashboard')
@Controller('api/mental-health')
export class MentalHealthDashboardController {
  constructor(
    private readonly dashboardService: MentalHealthDashboardService,
    private readonly summaryService: EmotionSummaryService,
    private readonly riskProfileService: RiskProfileService,
  ) {}

  /**
   * GET /api/mental-health/dashboard/:userId
   */
  @Get('dashboard/:userId')
  @ApiOperation({ summary: 'Dashboard overview' })
  async getDashboard(@Param('userId') userId: string) {
    try {
      const result = await this.dashboardService.getDashboardOverview(userId);
      
      // ✅ THÊM: Check data quality
      if (result.historical && result.historical.length < 3) {
        return {
          ...result,
          dataQuality: 'low',
          warning: 'Chưa đủ dữ liệu để phân tích chính xác. Cần ít nhất 3 sessions.',
        };
      }
      
      return {
        ...result,
        dataQuality: 'good',
      };
    } catch (error) {
      throw new BadRequestException(`Không thể tải dashboard: ${error.message}`);
    }
  }

  /**
   * GET /api/mental-health/predictions/:userId
   */
  @Get('predictions/:userId')
  @ApiOperation({ summary: 'Dự đoán risk 7-14 ngày tới' })
  async getPredictions(
    @Param('userId') userId: string,
    @Query('days') days: number = 14,
  ) {
    try {
      const predictions = await this.dashboardService.getPredictions(userId, days);
      
      // ✅ THÊM: Handle empty predictions
      if (!predictions || predictions.length === 0) {
        return {
          predictions: [],
          canPredict: false,
          message: 'Cần ít nhất 3 sessions trong 30 ngày qua để dự đoán',
          suggestion: 'Hãy hoàn thành thêm sessions để hệ thống có thể phân tích',
        };
      }
      
      return {
        predictions,
        canPredict: true,
        dataQuality: predictions.length >= 10 ? 'high' : 'medium',
      };
    } catch (error) {
      throw new BadRequestException(`Không thể tạo predictions: ${error.message}`);
    }
  }

  /**
   * GET /api/mental-health/realtime/:userId
   */
  @Get('realtime/:userId')
  @ApiOperation({ summary: 'Real-time metrics' })
  async getRealtimeMetrics(@Param('userId') userId: string) {
    return this.dashboardService.getRealtimeMetrics(userId);
  }

  /**
   * GET /api/mental-health/benchmark/:userId
   */
  @Get('benchmark/:userId')
  @ApiOperation({ summary: 'So sánh với người dùng tương đồng' })
  async getBenchmark(@Param('userId') userId: string) {
    const result = await this.dashboardService.getBenchmarkComparison(userId);
    
    // ✅ THÊM: Handle null case
    if (!result) {
      return {
        available: false,
        message: 'Chưa đủ dữ liệu hệ thống để so sánh (cần ít nhất 10 users)',
      };
    }
    
    return {
      available: true,
      ...result,
    };
  }

  /**
   * GET /api/mental-health/weekly-report/:userId
   */
  @Get('weekly-report/:userId')
  @ApiOperation({ summary: '[TIER 2] Báo cáo tuần tự động' })
  async getWeeklyReport(@Param('userId') userId: string) {
    try {
      return await this.summaryService.generateWeeklyReport(userId);
    } catch (error) {
      throw new BadRequestException(`Không thể tạo weekly report: ${error.message}`);
    }
  }

  /**
   * GET /api/mental-health/baseline-comparison/:userId
   */
  @Get('baseline-comparison/:userId')
  @ApiOperation({ summary: '[TIER 2] So sánh với baseline cá nhân' })
  async getBaselineComparison(@Param('userId') userId: string) {
    try {
      const result = await this.riskProfileService.getBaselineComparison(userId);
      
      // ✅ THÊM: Better messaging
      if (!result.hasBaseline) {
        return {
          ...result,
          suggestion: 'Hãy học đều đặn trong 2-3 tuần nữa để hệ thống tạo baseline cho bạn',
        };
      }
      
      return result;
    } catch (error) {
      throw new BadRequestException(`Không thể so sánh baseline: ${error.message}`);
    }
  }
}