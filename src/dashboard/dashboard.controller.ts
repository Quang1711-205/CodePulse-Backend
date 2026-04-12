import { Controller, Get, Param, UseGuards, Request, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardResponseDto } from './dto/dashboard-response.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  async getDashboard(@Request() req): Promise<DashboardResponseDto> {
    const userId = req.user.userId;
    return this.dashboardService.getDashboard(userId);
  }

  @Get('/overview')
  async getDashboards(
    @Query('userId') userId: number,
  ): Promise<DashboardResponseDto> {
    const userIds = Number(userId);
    return this.dashboardService.getDashboard(userIds);
  }


  @Get('weekly-progress')
  async getWeeklyProgress(
    @Request() req,
    @Query('period') period: 'this_week' | 'last_week' = 'this_week',
  ) {
    const userId = req.user.userId;
    return this.dashboardService.getWeeklyProgress(userId, period);
  }
}