import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { StatisticsService } from './statistics.service';

@Controller('statistics')
@UseGuards(JwtAuthGuard)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('learning')
  getLearningStats(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getLearningStats(userId);
  }

  @Get('time')
  getTimeStats(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getTimeStats(userId);
  }

  @Get('activity')
  getActivityStats(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getActivityStats(userId);
  }

  @Get('performance')
  getPerformanceStats(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getPerformanceStats(userId);
  }

  @Get('comparison')
  getComparisonStats(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getComparisonStats(userId);
  }

  @Get('weekly')
  getWeeklyActivity(@Req() req) {
    const userId = req.user.userId;
    return this.statisticsService.getWeeklyActivity(userId);
  }

  @Get('monthly')
  getMonthlyProgress(
    @Req() req,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    const userId = req.user.userId;

    return this.statisticsService.getMonthlyProgress(
      userId,
      month ? parseInt(month, 10) : undefined,
      year ? parseInt(year, 10) : undefined,
    );
  }
}
