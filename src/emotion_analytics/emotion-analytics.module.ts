// src/modules/emotion-analytics/emotion-analytics.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

// Entities
import { EmotionUserTrend } from './entities/emotion-user-trend.entity';
import { EmotionSession } from './entities/emotion-session.entity';
import { EmotionSnapshot } from './entities/emotion-snapshot.entity';
import { EmotionSessionSummary } from './entities/emotion-session-summary.entity';
import { InterventionLog } from './entities/Intervention-log.entity';
import { MentalHealthRiskProfile } from './entities/Mental-health-risk-profile.entity';
import { MentalHealthAlert } from './entities/Mentals-healths-alert.entity';

// Services
import { EmotionSessionService } from './services/emotion-session.service';
import { EmotionSnapshotService } from './services/emotion-snapshot.service';
import { EmotionSummaryService } from './services/emotion-summary.service';
import { EmotionAnalyticsService } from './services/emotion-analytics.service';
import { EmotionAiService } from './services/emotion-ai.service';
import { RiskProfileService } from './services/Risk-profile.service';
import { InterventionService } from './services/Intervention.service';
import { AlertDetectionService } from './services/Alert_detection.service';
import { MentalHealthDashboardService } from './services/mental-health-dashboard.service';

import { EarlyWarningService } from './services/early-warning.service';
import { InterventionOutcomeService } from './services/intervention-outcome.service';
import { ExplainableAlertService } from './services/explainable-alert.service';
import { ParentDashboardService } from './services/parent-dashboard.service';

// Controllers
import { EmotionAnalyticsController } from './controllers/emotion-analytics.controller';
import { EmotionDashboardController } from './controllers/emotion-dashboard.controller';
import { AdminMentalHealthController } from './controllers/Admin-mental-health.controller';
import { MentalHealthController } from './controllers/Mental-health.controller';
import { MentalHealthDashboardController  } from './controllers/mental-health-dashboard.controller';
import { EarlyWarningController } from './controllers/early-warning.controller';
import { ParentDashboardController } from './controllers/parent-dashboard.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature(
        [
        EmotionSession,
        EmotionSnapshot,
        EmotionSessionSummary,
        EmotionUserTrend,
        InterventionLog,
        MentalHealthRiskProfile,
        MentalHealthAlert,
        ],
        'emotionDB',
    ),
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  providers: [
    EmotionSessionService,
    EmotionSnapshotService,
    EmotionSummaryService,
    EmotionAnalyticsService,
    EmotionAiService,
    RiskProfileService,
    InterventionService,
    AlertDetectionService,
    MentalHealthDashboardService,
    EarlyWarningService,
    InterventionOutcomeService,
    ExplainableAlertService,
    ParentDashboardService,
  ],
  controllers: [
    EmotionAnalyticsController,
    EmotionDashboardController,
    AdminMentalHealthController,
    MentalHealthController,
    MentalHealthDashboardController,
    EarlyWarningController,
    ParentDashboardController,
  ],
  exports: [
    EmotionSessionService,
    EmotionAnalyticsService,
    RiskProfileService,
    InterventionService,
    AlertDetectionService,
    MentalHealthDashboardService,
    EarlyWarningService,
    ExplainableAlertService,
    ParentDashboardService,
  ],
})
export class EmotionAnalyticsModule {}