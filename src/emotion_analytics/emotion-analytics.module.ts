// src/modules/emotion-analytics/emotion-analytics.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

// Entities
import { EmotionUserTrend } from './entities/emotion-user-trend.entity';
import { EmotionSession } from './entities/emotion-session.entity';
import { EmotionSnapshot } from './entities/emotion-snapshot.entity';
import { EmotionSessionSummary } from './entities/emotion-session-summary.entity';

// Services
import { EmotionSessionService } from './services/emotion-session.service';
import { EmotionSnapshotService } from './services/emotion-snapshot.service';
import { EmotionSummaryService } from './services/emotion-summary.service';
import { EmotionAnalyticsService } from './services/emotion-analytics.service';
import { EmotionAiService } from './services/emotion-ai.service';

// Controllers
import { EmotionAnalyticsController } from './controllers/emotion-analytics.controller';
import { EmotionDashboardController } from './controllers/emotion-dashboard.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature(
        [
        EmotionSession,
        EmotionSnapshot,
        EmotionSessionSummary,
        EmotionUserTrend,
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
  ],
  controllers: [
    EmotionAnalyticsController,
    EmotionDashboardController,
  ],
  exports: [
    EmotionSessionService,
    EmotionAnalyticsService,
  ],
})
export class EmotionAnalyticsModule {}