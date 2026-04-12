import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AdminController } from './admin.controller';
import { AdminStatisticsController } from './controllers/admin-statistics.controller';
import { AdminUsersController } from './controllers/admin-users.controller';
import { AdminCoursesController } from './controllers/admin-courses.controller';
import { AdminExercisesController } from './controllers/admin-exercises.controller';
import { AdminSectionsController } from './controllers/admin-sections.controller';
import { AdminLessonsController } from './controllers/admin-lessons.controller';
import { AdminExerciseDetailsController } from './controllers/admin-exercise-details.controller';
import { AdminKnowledgeBaseController } from './controllers/admin-knowledge-base.controller';

import { AdminService } from './admin.service';
import { AdminStatisticsService } from './services/admin-statistics.service';
import { AdminUsersService } from './services/admin-users.services';
import { AdminCoursesService } from './services/admin-courses.service';
import { AdminExercisesService } from './services/admin-exercises.service';
import { AdminSectionsService } from './services/admin-sections.service';
import { AdminLessonsService } from './services/admin-lessons.service';
import { AdminExerciseDetailsService } from './services/admin-exercise-details.service';
import { AdminKnowledgeBaseService } from './services/admin-knowledge-base.service';

import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import {  PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserSectionProgress } from 'src/entities/user-section-progress.entity';  
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { Notification } from 'src/entities/notification.entity';
import { UserGoal } from 'src/entities/user-goal.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';

import { AiTokenUsage } from 'src/entities/ai-token-usage.entity';
import { EmotionSessionSummary } from 'src/emotion_analytics/entities/emotion-session-summary.entity';
import { UserActivityLog } from 'src/entities/user-activity-logs.entity';
import { TestCase } from 'src/entities/test-case.entity';
import { CommonMistake } from 'src/entities/common-mistakes.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { ExerciseSolution } from 'src/entities/exercise-solution.entity';
import { AiChatHistory } from 'src/entities/ai-chat-history.entity';
import { ChatbotKnowledgeBase } from 'src/entities/chatbot-knowledge-base.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      LearningPath,
      PathSection,
      Lesson,
      Exercise,
      ExerciseSubmission,
      UserPathProgress,
      UserSectionProgress,
      UserLessonProgress,
      XpTransaction,
      Notification,
      UserGoal,
      AiTokenUsage,
      EmotionSessionSummary,
      UserActivityLog,
      TestCase,
      CommonMistake,
      ExerciseStep,
      ExerciseSolution,
      AiChatHistory,
      ChatbotKnowledgeBase,
    ]),
  ],
  controllers: [
    AdminController,
    AdminStatisticsController,
    AdminUsersController,
    AdminCoursesController,
    AdminExercisesController,
    AdminSectionsController,
    AdminLessonsController,
    AdminExerciseDetailsController,
    AdminKnowledgeBaseController,
  ],
  providers: [
    AdminService,
    AdminStatisticsService,
    AdminUsersService,
    AdminCoursesService,
    AdminExercisesService,
    AdminSectionsService,
    AdminLessonsService,
    AdminExerciseDetailsService,
    AdminKnowledgeBaseService,
  ],
  exports: [AdminService],
})
export class AdminModule {}