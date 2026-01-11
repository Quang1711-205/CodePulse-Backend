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

        // Database cho Emotion Analytics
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

    AuthModule,
    UserProgressModule,
    LessonsModule,
    ExercisesModule,
    LearningPathsModule,
    AIHintModule,
    EmotionAnalyticsModule,
  ],
})
export class AppModule {}