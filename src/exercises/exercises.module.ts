// src/modules/exercises/exercises.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ExercisesController } from './exercises.controller';
import { ExercisesService } from './exercises.service';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { User } from 'src/entities/user.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GeminiAIService } from './ai.service';
import { UserProgressModule } from 'src/user-progress/user-progress.module';
import { NotificationModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      Exercise,
      ExerciseSubmission,
      User,
      ExerciseStep,
      UserLessonProgress,
      XpTransaction,
    ]),
    UserProgressModule,
    NotificationModule
  ],
  controllers: [ExercisesController],
  providers: [ExercisesService, GeminiAIService],
  exports: [ExercisesService],
})
export class ExercisesModule {}