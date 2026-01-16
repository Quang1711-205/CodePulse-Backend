
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminStatisticsController } from './controllers/admin-statistics.controller';
import { AdminUsersController } from './controllers/admin-users.controller';
import { AdminCoursesController } from './controllers/admin-courses.controller';
import { AdminExercisesController } from './controllers/admin-exercises.controller';
import { AdminStatisticsService } from './services/admin-statistics.service';
import { AdminUsersService } from './services/admin-users.services';
import { AdminCoursesService } from './services/admin-courses.service';
import { AdminExercisesService } from './services/admin-exercises.service';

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
    ]),
  ],
  controllers: [
    AdminController,
    AdminStatisticsController,
    AdminUsersController,
    AdminCoursesController,
    AdminExercisesController,
  ],
  providers: [
    AdminService,
    AdminStatisticsService,
    AdminUsersService,
    AdminCoursesService,
    AdminExercisesService,
  ],
  exports: [AdminService],
})
export class AdminModule {}