import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
// import { RiskProfileService } from '../services/risk-profile.service';
import { RiskProfileService } from '../services/Risk-profile.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
// import { MentalHealthAlert } from '../entities/mental-health-alert.entity';
// import { InterventionLog } from '../entities/intervention-log.entity';
import { MentalHealthAlert } from '../entities/Mentals-healths-alert.entity';
import { InterventionLog } from '../entities/Intervention-log.entity';
import { AlertStatus } from '../entities/Mentals-healths-alert.entity';

@ApiTags('Admin - Mental Health Monitoring')
@Controller('admin/mental-health')
// @UseGuards(AdminGuard) // Chỉ admin mới access được
export class AdminMentalHealthController {
  constructor(
    private readonly riskProfileService: RiskProfileService,
    @InjectRepository(MentalHealthAlert, 'emotionDB')
    private readonly alertRepo: Repository<MentalHealthAlert>,
    @InjectRepository(InterventionLog, 'emotionDB')
    private readonly interventionRepo: Repository<InterventionLog>,
  ) {}

  /**
   * GET /admin/mental-health/high-risk-users
   * Danh sách users có risk cao
   */
  @Get('high-risk-users')
  @ApiOperation({ summary: 'Danh sách users high-risk cần can thiệp' })
  async getHighRiskUsers() {
    const profiles = await this.riskProfileService.getHighRiskUsers();

    return {
      total: profiles.length,
      users: profiles.map((p) => ({
        userId: p.userId,
        riskLevel: p.overallRiskLevel,
        riskScore: Number(p.riskScore),
        breakdown: {
          stress: Number(p.stressRisk),
          burnout: Number(p.burnoutRisk),
          engagement: Number(p.engagementRisk),
          stability: Number(p.stabilityRisk),
        },
        flags: {
          consistentStruggle: p.hasConsistentStruggle,
          decliningPattern: p.hasDecliningPattern,
          interventionNeeded: p.interventionNeeded,
        },
        alerts: {
          unresolvedCount: p.unresolvedAlertsCount,
          totalCritical: p.totalCriticalAlerts,
          lastAlertAt: p.lastAlertAt,
        },
        activity: {
          sessionsLast7d: p.sessionsLast7d,
          daysSincePositive: p.daysSinceLastPositiveSession,
          consecutiveNegative: p.consecutiveNegativeSessions,
        },
        lastCalculated: p.lastCalculatedAt,
      })),
    };
  }

  /**
   * GET /admin/mental-health/system-metrics
   * System-wide metrics
   */
  @Get('system-metrics')
  @ApiOperation({ summary: 'System-wide mental health metrics' })
  async getSystemMetrics(
    @Query('period') period: '24h' | '7d' | '30d' = '24h',
  ) {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case '24h':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }

    // Parallel queries
    const [
      highRiskUsers,
      activeAlerts,
      recentInterventions,
      allInterventions,
    ] = await Promise.all([
      this.riskProfileService.getHighRiskUsers(),
      this.alertRepo.find({
        where: {
          status: AlertStatus.ACTIVE,
        },
      }),
      this.interventionRepo.find({
        where: {
          createdAt: MoreThan(startDate),
        },
      }),
      this.interventionRepo.find({
        where: {
          createdAt: MoreThan(
            new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          ),
        },
      }),
    ]);

    // Calculate engagement
    const viewed = recentInterventions.filter(
      (i) =>
        i.status === 'viewed' ||
        i.status === 'engaged' ||
        i.status === 'completed',
    ).length;
    const engaged = recentInterventions.filter(
      (i) => i.status === 'engaged' || i.status === 'completed',
    ).length;
    const completed = recentInterventions.filter(
      (i) => i.status === 'completed',
    ).length;

    const avgEngagement =
      recentInterventions.length > 0
        ? (viewed + engaged * 2 + completed * 3) /
          (recentInterventions.length * 3)
        : 0;

    // Alert breakdown
    const alertsByType = activeAlerts.reduce(
      (acc, alert) => {
        acc[alert.alertType] = (acc[alert.alertType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const alertsBySeverity = activeAlerts.reduce(
      (acc, alert) => {
        acc[alert.severity] = (acc[alert.severity] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Intervention breakdown
    const interventionsByType = recentInterventions.reduce(
      (acc, intervention) => {
        acc[intervention.interventionType] =
          (acc[intervention.interventionType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      period,
      overview: {
        highRiskUsersCount: highRiskUsers.length,
        activeAlertsCount: activeAlerts.length,
        interventionsSent: recentInterventions.length,
        avgInterventionEngagement: Number(
          (avgEngagement * 100).toFixed(1),
        ),
      },
      alerts: {
        total: activeAlerts.length,
        byType: alertsByType,
        bySeverity: alertsBySeverity,
      },
      interventions: {
        total: recentInterventions.length,
        byType: interventionsByType,
        effectiveness: {
          viewedRate: Number(
            (
              (viewed / (recentInterventions.length || 1)) *
              100
            ).toFixed(1),
          ),
          engagedRate: Number(
            (
              (engaged / (recentInterventions.length || 1)) *
              100
            ).toFixed(1),
          ),
          completedRate: Number(
            (
              (completed / (recentInterventions.length || 1)) *
              100
            ).toFixed(1),
          ),
        },
      },
      trends: {
        last30Days: {
          totalInterventions: allInterventions.length,
          avgPerDay: Number(
            (allInterventions.length / 30).toFixed(1),
          ),
        },
      },
    };
  }

  /**
   * GET /admin/mental-health/alert-trends
   * Xu hướng alerts theo thời gian
   */
  @Get('alert-trends')
  @ApiOperation({ summary: 'Alert trends over time' })
  async getAlertTrends(@Query('days') days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const alerts = await this.alertRepo.find({
      where: {
        detectedAt: MoreThan(startDate),
      },
      order: {
        detectedAt: 'ASC',
      },
    });

    // Group by date
    const dailyAlerts = alerts.reduce(
      (acc, alert) => {
        const date = alert.detectedAt.toISOString().split('T')[0];

        if (!acc[date]) {
          acc[date] = {
            date,
            total: 0,
            byType: {},
            bySeverity: {},
          };
        }

        acc[date].total++;
        acc[date].byType[alert.alertType] =
          (acc[date].byType[alert.alertType] || 0) + 1;
        acc[date].bySeverity[alert.severity] =
          (acc[date].bySeverity[alert.severity] || 0) + 1;

        return acc;
      },
      {} as Record<string, any>,
    );

    return {
      period: `${days} days`,
      totalAlerts: alerts.length,
      dailyBreakdown: Object.values(dailyAlerts),
    };
  }

  /**
   * GET /admin/mental-health/intervention-effectiveness
   * Hiệu quả tổng thể của interventions
   */
  @Get('intervention-effectiveness')
  @ApiOperation({
    summary: 'Overall intervention effectiveness metrics',
  })
  async getInterventionEffectiveness() {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const interventions = await this.interventionRepo.find({
      where: {
        createdAt: MoreThan(last30Days),
      },
    });

    if (interventions.length === 0) {
      return {
        message: 'No interventions in the last 30 days',
      };
    }

    // Overall metrics
    const viewed = interventions.filter(
      (i) =>
        i.status === 'viewed' ||
        i.status === 'engaged' ||
        i.status === 'completed',
    ).length;
    const engaged = interventions.filter(
      (i) => i.status === 'engaged' || i.status === 'completed',
    ).length;
    const completed = interventions.filter(
      (i) => i.status === 'completed',
    ).length;

    // By type
    const typeEffectiveness = interventions.reduce(
      (acc, intervention) => {
        const type = intervention.interventionType;

        if (!acc[type]) {
          acc[type] = {
            total: 0,
            viewed: 0,
            engaged: 0,
            completed: 0,
            ratings: [],
          };
        }

        acc[type].total++;

        if (
          intervention.status === 'viewed' ||
          intervention.status === 'engaged' ||
          intervention.status === 'completed'
        ) {
          acc[type].viewed++;
        }

        if (
          intervention.status === 'engaged' ||
          intervention.status === 'completed'
        ) {
          acc[type].engaged++;
        }

        if (intervention.status === 'completed') {
          acc[type].completed++;
        }

        if (intervention.effectivenessRating) {
          acc[type].ratings.push(intervention.effectivenessRating);
        }

        return acc;
      },
      {} as Record<string, any>,
    );

    // Calculate rates
    Object.keys(typeEffectiveness).forEach((type) => {
      const data = typeEffectiveness[type];
      data.viewedRate = Number(((data.viewed / data.total) * 100).toFixed(1));
      data.engagedRate = Number(((data.engaged / data.total) * 100).toFixed(1));
      data.completedRate = Number(
        ((data.completed / data.total) * 100).toFixed(1),
      );
      data.avgRating =
        data.ratings.length > 0
          ? Number(
              (
                data.ratings.reduce((sum: number, r: number) => sum + r, 0) /
                data.ratings.length
              ).toFixed(2),
            )
          : null;
    });

    return {
      period: '30 days',
      overall: {
        totalInterventions: interventions.length,
        viewedRate: Number(((viewed / interventions.length) * 100).toFixed(1)),
        engagedRate: Number(
          ((engaged / interventions.length) * 100).toFixed(1),
        ),
        completedRate: Number(
          ((completed / interventions.length) * 100).toFixed(1),
        ),
      },
      byType: typeEffectiveness,
    };
  }
}