import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/goal.dto';

@Controller('goals')
@UseGuards(JwtAuthGuard)
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  async getActiveGoals(@Request() req) {
    const userId = req.user.userId;
    return this.goalsService.getActiveGoals(userId);
  }

  @Post()
  async createGoal(@Request() req, @Body() dto: CreateGoalDto) {
    const userId = req.user.userId;
    return this.goalsService.createGoal(userId, dto);
  }

  @Get('statistics')
  async getStatistics(@Request() req) {
    const userId = req.user.userId;
    return this.goalsService.getGoalStatistics(userId);
  }

  @Post('initialize-daily')
  async initializeDailyGoals(@Request() req) {
    const userId = req.user.userId;
    await this.goalsService.createDefaultDailyGoals(userId);
    return { success: true };
  }
}
