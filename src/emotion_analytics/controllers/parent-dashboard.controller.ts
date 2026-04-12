// src/mental-health/controllers/parent-dashboard.controller.ts

import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';

import { ParentDashboardService } from '../services/parent-dashboard.service';

@ApiTags('Parent Mental Health Dashboard')
@Controller('api/parent/mental-health')
// @UseGuards(JwtAuthGuard)
export class ParentDashboardController {
  constructor(
    private readonly parentDashboardService: ParentDashboardService,
  ) {}

  /**
   * ============================================================================
   * 🟢 TẦNG 1: Overview - Trạng thái tổng quát
   * ============================================================================
   * GET /api/parent/mental-health/:userId/overview
   * 
   * Chỉ hiển thị 1 card đơn giản, dễ hiểu
   */
  @Get(':userId/overview')
  @ApiOperation({ 
    summary: '[PARENT] Tổng quan sức khỏe tinh thần con (Tầng 1)',
    description: 'Trạng thái tổng quát: Ổn định / Cần chú ý / Nên nghỉ ngơi'
  })
  async getOverview(@Param('userId') userId: string) {
    return this.parentDashboardService.getParentOverview(userId);
  }

  /**
   * ============================================================================
   * 🟡 TẦNG 2: Trends - Xu hướng theo thời gian
   * ============================================================================
   * GET /api/parent/mental-health/:userId/trends
   * 
   * Biểu đồ đơn giản: Low / Medium / High
   */
  @Get(':userId/trends')
  @ApiOperation({ 
    summary: '[PARENT] Xu hướng học tập (Tầng 2)',
    description: 'Biểu đồ tuần/tháng với 3 chỉ số tối giản'
  })
  async getTrends(
    @Param('userId') userId: string,
    @Query('period') period: 'week' | 'month' = 'week',
  ) {
    return this.parentDashboardService.getParentTrends(userId, period);
  }

  /**
   * ============================================================================
   * 🟠 TẦNG 3: Alerts - Cảnh báo sớm (khi cần)
   * ============================================================================
   * GET /api/parent/mental-health/:userId/alerts
   * 
   * Chỉ hiển thị khi có pattern xấu kéo dài
   */
  @Get(':userId/alerts')
  @ApiOperation({ 
    summary: '[PARENT] Cảnh báo sớm (Tầng 3)',
    description: 'Chỉ hiển thị khi pattern kéo dài ≥7 ngày'
  })
  async getAlerts(@Param('userId') userId: string) {
    return this.parentDashboardService.getParentAlerts(userId);
  }

  /**
   * ============================================================================
   * 🔵 TẦNG 4: Actions - Gợi ý hành động
   * ============================================================================
   * GET /api/parent/mental-health/:userId/suggestions
   * 
   * Gợi ý cụ thể: Nói chuyện / Nghỉ ngơi / Khen ngợi
   */
  @Get(':userId/suggestions')
  @ApiOperation({ 
    summary: '[PARENT] Gợi ý hành động tích cực (Tầng 4)',
    description: 'Hành động cụ thể phụ huynh có thể làm'
  })
  async getSuggestions(@Param('userId') userId: string) {
    return this.parentDashboardService.getParentSuggestions(userId);
  }

  /**
   * ============================================================================
   * 📊 WEEKLY REPORT - Báo cáo tự động hàng tuần
   * ============================================================================
   * GET /api/parent/mental-health/:userId/weekly-report
   * 
   * Tóm tắt tuần qua gửi email cho phụ huynh
   */
  @Get(':userId/weekly-report')
  @ApiOperation({ 
    summary: '[PARENT] Báo cáo tuần',
    description: 'Tóm tắt nhân văn về tuần học của con'
  })
  async getWeeklyReport(
    @Param('userId') userId: string,
  ) {
    return this.parentDashboardService.getWeeklyReport(userId);
  }
}