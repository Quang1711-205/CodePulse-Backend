import { Controller, Get, Param, Query, UseGuards, BadGatewayException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EmotionSessionService } from '../services/emotion-session.service';
import { EmotionSummaryService } from '../services/emotion-summary.service';
import { SessionStatus } from '../entities/emotion-session.entity';

@ApiTags('Emotion Dashboard')
@Controller('emotion-dashboard')
// @UseGuards(JwtAuthGuard)
export class EmotionDashboardController {
  constructor(
    private readonly sessionService: EmotionSessionService,
    private readonly summaryService: EmotionSummaryService,
  ) {}

  /**
   * GET USER SESSIONS
   * GET /emotion-dashboard/users/:userId/sessions
   */
  @Get('users/:userId/sessions')
  @ApiOperation({ summary: 'Lấy danh sách sessions của user' })
  async getUserSessions(
    @Param('userId') userId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('status') status?: SessionStatus,
  ) {
    return this.sessionService.getUserSessions(userId, {
      limit: limit || 20,
      offset: offset || 0,
      status,
    });
  }

  /**
   * GET SESSION SUMMARY
   * GET /emotion-dashboard/sessions/:sessionId/summary
   */
  @Get('sessions/:sessionId/summary')
  @ApiOperation({ summary: 'Lấy summary của session' })
  async getSessionSummary(@Param('sessionId') sessionId: string) {
    const summary = await this.summaryService.getSummary(sessionId);

    if (!summary) {
      return {
        error: 'Summary not found',
        message: 'This session may not be completed yet',
      };
    }

    return {
      summary: {
        dominantEmotion: summary.dominantEmotion,
        emotionDistribution: summary.emotionDistribution,
        mentalHealthScore: summary.mentalHealthScore,
        focusScore: summary.focusScore,
        stressScore: summary.stressScore,
        flowTimeSeconds: summary.flowTimeSeconds,
        timeBreakdown: {
          positive: summary.positiveTimeSeconds,
          neutral: summary.neutralTimeSeconds,
          negative: summary.negativeTimeSeconds,
        },
        qualityMetrics: {
          avgConfidence: Number(summary.avgConfidence),
          avgStability: Number(summary.avgStability),
          reliabilityRate: Number(summary.reliabilityRate),
        },
        emotionChanges: summary.emotionChanges,
        emotionalVolatility: Number(summary.emotionalVolatility),
        peakMoments: summary.peakMoments,
        struggleMoments: summary.struggleMoments,
        suggestions: summary.suggestions,
        totalSnapshots: summary.totalSnapshots,
        analysisQuality: summary.analysisQuality,
      },
    };
  }

  /**
   * GET USER WEEKLY TREND
   * GET /emotion-dashboard/users/:userId/weekly-trend
   */
  @Get('users/:userId/weekly-trend')
  @ApiOperation({ summary: 'Lấy xu hướng 7 ngày gần nhất' })
  async getUserWeeklyTrend(@Param('userId') userId: string) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionService.getCompletedSessionsInRange(
      userId,
      startDate,
      endDate,
    );

    // Group by date
    const dailyStats = sessions.reduce((acc, session) => {
      const date = session.startedAt.toISOString().split('T')[0];

      if (!acc[date]) {
        acc[date] = {
          date,
          sessionCount: 0,
          totalDuration: 0,
          avgMentalHealth: 0,
          avgFocus: 0,
          avgStress: 0,
          summaries: [],
        };
      }

      acc[date].sessionCount++;
      acc[date].totalDuration += session.durationSeconds || 0;

      if (session.summary) {
        acc[date].summaries.push(session.summary);
      }

      return acc;
    }, {} as Record<string, any>);

    // Calculate averages
    Object.values(dailyStats).forEach((day: any) => {
      if (day.summaries.length > 0) {
        day.avgMentalHealth =
          day.summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
          day.summaries.length;
        day.avgFocus =
          day.summaries.reduce((sum, s) => sum + s.focusScore, 0) /
          day.summaries.length;
        day.avgStress =
          day.summaries.reduce((sum, s) => sum + s.stressScore, 0) /
          day.summaries.length;
      }
      delete day.summaries;
    });

    return {
      startDate,
      endDate,
      dailyStats: Object.values(dailyStats),
    };
  }

  /**
   * GET USER MONTHLY SUMMARY
   * GET /emotion-dashboard/users/:userId/monthly-summary
   */
  @Get('users/:userId/monthly-summary')
  @ApiOperation({ summary: 'Tổng hợp theo tháng' })
  async getUserMonthlySummary(@Param('userId') userId: string) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sessions = await this.sessionService.getCompletedSessionsInRange(
      userId,
      startDate,
      endDate,
    );

    const summaries = sessions
      .map((s) => s.summary)
      .filter((s) => s != null);

    if (summaries.length === 0) {
      return {
        totalSessions: 0,
        message: 'No completed sessions in the last 30 days',
      };
    }

    return {
      totalSessions: sessions.length,
      totalDuration: sessions.reduce(
        (sum, s) => sum + (s.durationSeconds || 0),
        0,
      ),
      avgMentalHealth:
        summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
        summaries.length,
      avgFocus:
        summaries.reduce((sum, s) => sum + s.focusScore, 0) / summaries.length,
      avgStress:
        summaries.reduce((sum, s) => sum + s.stressScore, 0) / summaries.length,
      emotionDistribution: {
        negative:
          summaries.reduce((sum, s) => sum + s.emotionDistribution.negative, 0) /
          summaries.length,
        neutral:
          summaries.reduce((sum, s) => sum + s.emotionDistribution.neutral, 0) /
          summaries.length,
        positive:
          summaries.reduce((sum, s) => sum + s.emotionDistribution.positive, 0) /
          summaries.length,
      },
      topExercises: this.getTopExercises(sessions),
    };
  }

  private getTopExercises(sessions: any[]): any[] {
    const exerciseMap = sessions.reduce((acc, session) => {
      const exerciseId = session.exerciseId;

      if (!acc[exerciseId]) {
        acc[exerciseId] = {
          exerciseId,
          count: 0,
          totalDuration: 0,
          avgMentalHealth: 0,
          summaries: [],
        };
      }

      acc[exerciseId].count++;
      acc[exerciseId].totalDuration += session.durationSeconds || 0;

      if (session.summary) {
        acc[exerciseId].summaries.push(session.summary);
      }

      return acc;
    }, {});

    const exercises = Object.values(exerciseMap).map((ex: any) => {
      if (ex.summaries.length > 0) {
        ex.avgMentalHealth =
          ex.summaries.reduce((sum, s) => sum + s.mentalHealthScore, 0) /
          ex.summaries.length;
      }
      delete ex.summaries;
      return ex;
    });

    return exercises.sort((a: any, b: any) => b.count - a.count).slice(0, 5);
  }


  @Get('sessions/compare')
    @ApiOperation({ summary: 'So sánh nhiều sessions' })
    async compareSessions(@Query('ids') ids: string) {
    const sessionIds = ids.split(',').map((id) => id.trim());
    
    if (sessionIds.length < 2) {
        throw new BadRequestException('Need at least 2 session IDs to compare');
    }
    
    if (sessionIds.length > 5) {
        throw new BadRequestException('Cannot compare more than 5 sessions at once');
    }

    return this.summaryService.compareSessions(sessionIds);
    }

  @Get('users/:userId/weekly-report')
  @ApiOperation({ summary: 'Báo cáo tuần tự động' })
  async getWeeklyReport(@Param('userId') userId: string) {
    return this.summaryService.generateWeeklyReport(userId);
  }
}