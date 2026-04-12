import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
// import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
// import { AlertDetectionService } from '../services/alert-detection.service';
// import { RiskProfileService } from '../services/risk-profile.service';
// import { InterventionService } from '../services/intervention.service';
// import { AlertStatus } from '../entities/mental-health-alert.entity';

import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AlertDetectionService } from '../services/Alert_detection.service';
import { RiskProfileService } from '../services/Risk-profile.service';
import { InterventionService } from '../services/Intervention.service';
import { AlertStatus } from '../entities/Mentals-healths-alert.entity';

@ApiTags('Mental Health Monitoring')
@Controller('mental-health')
// @UseGuards(JwtAuthGuard)
export class MentalHealthController {
  constructor(
    private readonly alertService: AlertDetectionService,
    private readonly riskProfileService: RiskProfileService,
    private readonly interventionService: InterventionService,
  ) {}

  /**
   * ==========================================
   * USER MENTAL HEALTH DASHBOARD
   * ==========================================
   */

  /**
   * GET /mental-health/users/:userId/dashboard
   * Overview toàn bộ trạng thái sức khỏe tinh thần
   */
  @Get('users/:userId/dashboard')
  @ApiOperation({ summary: 'Dashboard sức khỏe tinh thần của user' })
  async getUserMentalHealthDashboard(@Param('userId') userId: string) {
    const [profile, activeAlerts, recentInterventions] = await Promise.all([
      this.riskProfileService.getUserRiskProfile(userId),
      this.alertService.getUserActiveAlerts(userId),
      this.interventionService.getUserInterventions(userId, 5),
    ]);

    return {
      riskProfile: profile
        ? {
            overallRiskLevel: profile.overallRiskLevel,
            riskScore: Number(profile.riskScore),
            components: {
              stress: Number(profile.stressRisk),
              burnout: Number(profile.burnoutRisk),
              engagement: Number(profile.engagementRisk),
              stability: Number(profile.stabilityRisk),
            },
            trends: {
              mentalHealth7d: Number(profile.mentalHealthTrend7d),
              mentalHealth30d: Number(profile.mentalHealthTrend30d),
              focus7d: Number(profile.focusTrend7d),
              stress7d: Number(profile.stressTrend7d),
            },
            flags: {
              consistentStruggle: profile.hasConsistentStruggle,
              decliningPattern: profile.hasDecliningPattern,
              irregularSchedule: profile.hasIrregularSchedule,
              excessiveStudy: profile.hasExcessiveStudy,
            },
            activity: {
              sessionsLast7d: profile.sessionsLast7d,
              sessionsLast30d: profile.sessionsLast30d,
              avgSessionMinutes: Number(profile.avgSessionDurationMinutes),
              abandonedRate: Number(profile.abandonedSessionsRate),
            },
            recommendations: profile.activeRecommendations,
            interventionNeeded: profile.interventionNeeded,
            lastCalculated: profile.lastCalculatedAt,
          }
        : null,
      activeAlerts: {
        count: activeAlerts.length,
        critical: activeAlerts.filter((a) => a.severity === 'critical').length,
        warning: activeAlerts.filter((a) => a.severity === 'warning').length,
        alerts: activeAlerts.map((a) => ({
          id: a.id,
          type: a.alertType,
          severity: a.severity,
          message: a.message,
          riskScore: a.riskScore,
          detectedAt: a.detectedAt,
          recommendations: a.recommendations,
        })),
      },
      recentInterventions: recentInterventions.map((i) => ({
        id: i.id,
        type: i.interventionType,
        message: i.message,
        status: i.status,
        createdAt: i.createdAt,
      })),
    };
  }

  /**
   * GET /mental-health/users/:userId/risk-profile
   * Chi tiết risk profile
   */
  @Get('users/:userId/risk-profile')
  @ApiOperation({ summary: 'Chi tiết risk profile' })
  async getUserRiskProfile(@Param('userId') userId: string) {
    const profile = await this.riskProfileService.getUserRiskProfile(userId);

    if (!profile) {
      return {
        error: 'Profile not found',
        message: 'Risk profile chưa được tính toán. Hãy hoàn thành ít nhất 1 session.',
      };
    }

    return {
      profile: {
        overallRiskLevel: profile.overallRiskLevel,
        riskScore: Number(profile.riskScore),
        breakdown: {
          stressRisk: Number(profile.stressRisk),
          burnoutRisk: Number(profile.burnoutRisk),
          engagementRisk: Number(profile.engagementRisk),
          stabilityRisk: Number(profile.stabilityRisk),
        },
        trends: {
          mentalHealth: {
            last7Days: Number(profile.mentalHealthTrend7d),
            last30Days: Number(profile.mentalHealthTrend30d),
            interpretation:
              profile.mentalHealthTrend7d > 0 ? 'improving' : 'declining',
          },
          focus: {
            last7Days: Number(profile.focusTrend7d),
            interpretation: profile.focusTrend7d > 0 ? 'improving' : 'declining',
          },
          stress: {
            last7Days: Number(profile.stressTrend7d),
            interpretation:
              profile.stressTrend7d > 0 ? 'increasing' : 'decreasing',
          },
        },
        activityMetrics: {
          sessionsLast7d: profile.sessionsLast7d,
          sessionsLast30d: profile.sessionsLast30d,
          avgSessionDuration: Number(profile.avgSessionDurationMinutes),
          abandonedRate: Number(profile.abandonedSessionsRate),
        },
        patterns: {
          consistentStruggle: profile.hasConsistentStruggle,
          decliningPattern: profile.hasDecliningPattern,
          irregularSchedule: profile.hasIrregularSchedule,
          excessiveStudy: profile.hasExcessiveStudy,
          daysSincePositive: profile.daysSinceLastPositiveSession,
          consecutiveNegative: profile.consecutiveNegativeSessions,
        },
        alertHistory: {
          totalCritical: profile.totalCriticalAlerts,
          unresolvedCount: profile.unresolvedAlertsCount,
          lastAlertAt: profile.lastAlertAt,
        },
        recommendations: profile.activeRecommendations,
        interventionNeeded: profile.interventionNeeded,
        lastCalculated: profile.lastCalculatedAt,
      },
    };
  }

  /**
   * POST /mental-health/users/:userId/risk-profile/calculate
   * Trigger tính toán risk profile
   */
  @Post('users/:userId/risk-profile/calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tính toán lại risk profile' })
  async calculateRiskProfile(@Param('userId') userId: string) {
    const profile = await this.riskProfileService.calculateRiskProfile(userId);

    return {
      success: true,
      message: 'Risk profile calculated successfully',
      riskLevel: profile.overallRiskLevel,
      riskScore: Number(profile.riskScore),
    };
  }

  /**
   * ==========================================
   * ALERTS MANAGEMENT
   * ==========================================
   */

  /**
   * GET /mental-health/users/:userId/alerts
   * Danh sách alerts của user
   */
  @Get('users/:userId/alerts')
  @ApiOperation({ summary: 'Danh sách alerts' })
  async getUserAlerts(
    @Param('userId') userId: string,
    @Query('status') status?: AlertStatus,
    @Query('limit') limit?: number,
  ) {
    const alerts = await this.alertService.getUserActiveAlerts(userId);

    let filtered = alerts;
    if (status) {
      filtered = alerts.filter((a) => a.status === status);
    }

    if (limit) {
      filtered = filtered.slice(0, Number(limit));
    }

    return {
      total: filtered.length,
      alerts: filtered.map((a) => ({
        id: a.id,
        sessionId: a.sessionId,
        type: a.alertType,
        severity: a.severity,
        status: a.status,
        message: a.message,
        detailedAnalysis: a.detailedAnalysis,
        metadata: a.metadata,
        recommendations: a.recommendations,
        riskScore: a.riskScore,
        detectedAt: a.detectedAt,
        acknowledgedAt: a.acknowledgedAt,
        resolvedAt: a.resolvedAt,
      })),
    };
  }

  /**
   * GET /mental-health/alerts/:alertId
   * Chi tiết alert
   */
  @Get('alerts/:alertId')
  @ApiOperation({ summary: 'Chi tiết alert' })
  async getAlertDetail(@Param('alertId') alertId: string) {
    // TODO: Implement getAlertDetail in service
    return {
      message: 'Alert detail endpoint',
      alertId,
    };
  }

  /**
   * PUT /mental-health/alerts/:alertId/acknowledge
   * Xác nhận đã đọc alert
   */
  @Put('alerts/:alertId/acknowledge')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xác nhận alert' })
  async acknowledgeAlert(@Param('alertId') alertId: string) {
    await this.alertService.acknowledgeAlert(alertId);

    return {
      success: true,
      message: 'Alert acknowledged',
    };
  }

  /**
   * PUT /mental-health/alerts/:alertId/resolve
   * Đánh dấu đã giải quyết
   */
  @Put('alerts/:alertId/resolve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu alert đã giải quyết' })
  async resolveAlert(@Param('alertId') alertId: string) {
    await this.alertService.resolveAlert(alertId);

    return {
      success: true,
      message: 'Alert resolved',
    };
  }

  /**
   * PUT /mental-health/alerts/:alertId/dismiss
   * Bỏ qua alert
   */
  @Put('alerts/:alertId/dismiss')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bỏ qua alert' })
  async dismissAlert(@Param('alertId') alertId: string) {
    await this.alertService.dismissAlert(alertId);

    return {
      success: true,
      message: 'Alert dismissed',
    };
  }

  /**
   * ==========================================
   * INTERVENTIONS
   * ==========================================
   */

  /**
   * GET /mental-health/users/:userId/interventions
   * Lịch sử interventions
   */
  @Get('users/:userId/interventions')
  @ApiOperation({ summary: 'Lịch sử interventions' })
  async getUserInterventions(
    @Param('userId') userId: string,
    @Query('limit') limit?: number,
  ) {
    const interventions = await this.interventionService.getUserInterventions(
      userId,
      limit ? Number(limit) : 20,
    );

    return {
      total: interventions.length,
      interventions: interventions.map((i) => ({
        id: i.id,
        alertId: i.alertId,
        type: i.interventionType,
        status: i.status,
        message: i.message,
        content: i.content,
        deliveryChannel: i.deliveryChannel,
        createdAt: i.createdAt,
        viewedAt: i.viewedAt,
        engagedAt: i.engagedAt,
        completedAt: i.completedAt,
        effectivenessRating: i.effectivenessRating,
      })),
    };
  }

  /**
   * PUT /mental-health/interventions/:interventionId/viewed
   * Đánh dấu đã xem
   */
  @Put('interventions/:interventionId/viewed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu intervention đã xem' })
  async markInterventionViewed(
    @Param('interventionId') interventionId: string,
  ) {
    await this.interventionService.markAsViewed(interventionId);

    return {
      success: true,
      message: 'Intervention marked as viewed',
    };
  }

  /**
   * PUT /mental-health/interventions/:interventionId/engaged
   * Đánh dấu đã tương tác
   */
  @Put('interventions/:interventionId/engaged')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu đã tương tác với intervention' })
  async markInterventionEngaged(
    @Param('interventionId') interventionId: string,
  ) {
    await this.interventionService.markAsEngaged(interventionId);

    return {
      success: true,
      message: 'Intervention marked as engaged',
    };
  }

  /**
   * PUT /mental-health/interventions/:interventionId/completed
   * Đánh dấu đã hoàn thành
   */
  @Put('interventions/:interventionId/completed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu intervention đã hoàn thành' })
  async markInterventionCompleted(
    @Param('interventionId') interventionId: string,
  ) {
    await this.interventionService.markAsCompleted(interventionId);

    return {
      success: true,
      message: 'Intervention marked as completed',
    };
  }

  /**
   * POST /mental-health/interventions/:interventionId/feedback
   * Gửi feedback về intervention
   */
  @Post('interventions/:interventionId/feedback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Gửi feedback về intervention' })
  async submitInterventionFeedback(
    @Param('interventionId') interventionId: string,
    @Body() body: { rating: number; feedback?: string },
  ) {
    await this.interventionService.submitFeedback(
      interventionId,
      body.rating,
      body.feedback,
    );

    return {
      success: true,
      message: 'Feedback submitted',
    };
  }

  /**
   * GET /mental-health/users/:userId/intervention-effectiveness
   * Hiệu quả của interventions
   */
  @Get('users/:userId/intervention-effectiveness')
  @ApiOperation({ summary: 'Hiệu quả intervention' })
  async getInterventionEffectiveness(@Param('userId') userId: string) {
    const effectiveness =
      await this.interventionService.getInterventionEffectiveness(userId);

    return {
      effectiveness: {
        totalSent: effectiveness.totalSent,
        viewedRate: Number((effectiveness.viewedRate * 100).toFixed(1)),
        engagedRate: Number((effectiveness.engagedRate * 100).toFixed(1)),
        completedRate: Number((effectiveness.completedRate * 100).toFixed(1)),
        avgRating: Number(effectiveness.avgRating.toFixed(2)),
      },
    };
  }

  /**
   * ==========================================
   * PATTERN ANALYSIS
   * ==========================================
   */

  /**
   * POST /mental-health/users/:userId/analyze-patterns
   * Trigger phân tích patterns
   */
  @Post('users/:userId/analyze-patterns')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Phân tích patterns sức khỏe tinh thần' })
  async analyzePatterns(@Param('userId') userId: string) {
    const alerts = await this.alertService.runPatternAnalysis(userId);

    return {
      success: true,
      message: `Pattern analysis completed`,
      alertsDetected: alerts.length,
      alerts: alerts.map((a) => ({
        type: a.alertType,
        severity: a.severity,
        message: a.message,
        riskScore: a.riskScore,
      })),
    };
  }

  @Get('users/:userId/baseline-comparison')
  @ApiOperation({ summary: 'So sánh với baseline cá nhân' })
  async getBaselineComparison(@Param('userId') userId: string) {
    return this.riskProfileService.getBaselineComparison(userId);
  }
}