import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminStatisticsService } from '../services/admin-statistics.service';

@Controller('/admin/statistics')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminStatisticsController {
  constructor(private readonly statisticsService: AdminStatisticsService) {}

  @Get('overview')
  async getOverview() {
    return this.statisticsService.getOverviewStatistics();
  }

  @Get('users')
  async getUserStatistics(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'weekly',
  ) {
    return this.statisticsService.getUserStatistics(period);
  }

  @Get('learning')
  async getLearningStatistics() {
    return this.statisticsService.getLearningStatistics();
  }

  @Get('revenue')
  async getRevenueStatistics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.statisticsService.getRevenueStatistics(startDate, endDate);
  }

  @Get('engagement')
  async getEngagementMetrics() {
    return this.statisticsService.getEngagementMetrics();
  }
}