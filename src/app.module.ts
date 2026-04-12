import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UserProgressModule } from './user-progress/user-progress.module';
import { LessonsModule } from './lessons/lessons.module';
import { ExercisesModule } from './exercises/exercises.module';
import { LearningPathsModule } from './learning-paths/learning-paths.module';
import { AIHintModule } from './ai-hint/ai-hint.module';
import { EmotionAnalyticsModule } from './emotion_analytics/emotion-analytics.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationModule } from './notifications/notifications.module';
import { UserProfileModule } from './user-profile/user-profile.module';
import { StatisticsModule } from './statistics/statistics.module';
import { GoalsModule } from './goals/goals.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AiChatModule } from './ai-chat/ai-chat.module';
import { AdminModule } from './admin/admin.module';
import { Admin } from 'typeorm';
import { PaymentModule } from './payment/payment.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { PlacementModule } from './placement/placement.module';
import { LearningPathPremiumModule } from './learning-path-premium/learning-path.module';
import { LessonModule } from './premium/lesson/lesson.module';
import { FreePracticeModule } from './premium/free-practice/free-practice.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 3306,
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '123456',
      database: process.env.DB_DATABASE || 'learn_code',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
      logging: true,
    }),

    TypeOrmModule.forRoot({
      name: 'premium', 
      type: 'mysql',
      host: process.env.DB_PREMIUM_HOST || 'localhost',
      port: parseInt(process.env.DB_PREMIUM_PORT) || 3306,
      username: process.env.DB_PREMIUM_USERNAME || 'root',
      password: process.env.DB_PREMIUM_PASSWORD || '123456',
      database: process.env.DB_PREMIUM_DATABASE || 'learn_code_premium',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
      logging: true,
    }),

      
    TypeOrmModule.forRoot({
      name: 'emotionDB', // Connection name riêng
      type: 'mysql',
      host: process.env.EMOTION_DB_HOST || 'localhost',
      port: parseInt(process.env.EMOTION_DB_PORT) || 3306,
      username: process.env.EMOTION_DB_USERNAME || 'root',
      password: process.env.EMOTION_DB_PASSWORD || '123456',
      database: process.env.EMOTION_DB_DATABASE || 'emotion_analytics',
      entities: [__dirname + '/emotion_analytics/**/*.entity{.ts,.js}'], // Only emotion entities
      synchronize: false,
      logging: true,
    }),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Thư mục chứa file tĩnh
      serveRoot: '/uploads', // URL gốc để truy cập file tĩnh
    }),


    AuthModule,
    UserProgressModule,
    LessonsModule,
    ExercisesModule,
    LearningPathsModule,
    AIHintModule,
    EmotionAnalyticsModule,
    DashboardModule,
    NotificationModule,
    UserProfileModule,
    StatisticsModule,
    GoalsModule,
    RecommendationsModule,
    AiChatModule,
    AdminModule,
    PaymentModule,
    OnboardingModule,
    PlacementModule,
    LearningPathPremiumModule,
    LessonModule,
    FreePracticeModule,
  ],
})
export class AppModule {}