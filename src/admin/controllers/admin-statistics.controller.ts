import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminStatisticsService } from '../services/admin-statistics.service';

import { DefaultValuePipe, ParseIntPipe } from '@nestjs/common';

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

  /**
   * GET /admin/statistics/submission-trends?days=30
   * Biểu đồ submissions theo ngày
   */
  @Get('submission-trends')
  async getSubmissionTrends(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number
  ) {
    return this.statisticsService.getSubmissionTrends(days);
  }

  /**
   * GET /admin/statistics/emotion-distribution?startDate=2024-01-01&endDate=2024-12-31
   * Phân bố trạng thái cảm xúc
   */
  @Get('emotion-distribution')
  async getEmotionDistribution(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.statisticsService.getEmotionDistribution(startDate, endDate);
  }

  /**
   * GET /admin/statistics/recent-activities?limit=20
   * Hoạt động gần đây
   */
  @Get('recent-activities')
  async getRecentActivities(
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number
  ) {
    return this.statisticsService.getRecentActivities(limit);
  }

  /**
   * GET /admin/statistics/top-users?limit=10
   * Top người dùng theo XP
   */
  @Get('top-users')
  async getTopUsersByXP(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number
  ) {
    return this.statisticsService.getTopUsersByXP(limit);
  }

  /**
   * GET /admin/statistics/submissions-by-difficulty
   * Thống kê submissions theo độ khó
   */
  @Get('submissions-by-difficulty')
  async getSubmissionsByDifficulty() {
    return this.statisticsService.getSubmissionsByDifficulty();
  }

  /**
   * GET /admin/statistics/token-trends?days=30
   * Biểu đồ token usage
   */
  @Get('token-trends')
  async getTokenUsageTrends(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
  ) {
    return this.statisticsService.getTokenUsageTrends(days);
  }

  /**
   * GET /admin/statistics/context-quality?days=30
   * Thống kê chất lượng context AI
   */
  @Get('context-quality')
  async getContextQualityStats(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
  ) {
    return this.statisticsService.getContextQualityStats(days);
  }

  /**
   * GET /admin/statistics/language-stats?days=30
   * Thống kê ngôn ngữ lập trình
   */
  @Get('language-stats')
  async getLanguageStats(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
  ) {
    return this.statisticsService.getLanguageStats(days);
  }

  /**
   * GET /admin/statistics/knowledge-stats
   * Thống kê knowledge base
   */
  @Get('knowledge-stats')
  async getKnowledgeBaseStats() {
    return this.statisticsService.getKnowledgeBaseStats();
  }

  /**
   * GET /admin/statistics/ai-dashboard?days=30
   * Tổng hợp AI dashboard
   */
  @Get('ai-dashboard')
  async getAIDashboardStats(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
  ) {
    return this.statisticsService.getAIDashboardStats(days);
  }
  
  /**
   * GET /admin/statistics/user-growth?period=weekly
   * Thống kê tăng trưởng người dùng
   */
  @Get('user-growth')
  async getUserGrowth(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'weekly',
  ) {
    return this.statisticsService.getUserStatistics(period);
  }
}