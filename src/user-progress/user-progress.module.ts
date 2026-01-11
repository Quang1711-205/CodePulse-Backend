// src/modules/user-progress/user-progress.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserProgressController } from './user-progress.controller';
import { UserProgressService } from './user-progress.service';
import { LearningPath } from '../entities/learning-path.entity';
import { PathSection } from '../entities/path-sections.entity';
import { Lesson } from '../entities/lesson.entity';
import { Exercise } from '../entities/exercise.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { UserLessonProgress } from '../entities/user-lesson-progress.entity';
import { ExerciseSubmission } from '../entities/exercise-submissions.entity';
import { User } from '../entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LearningPath,
      PathSection,
      Lesson,
      Exercise,
      UserPathProgress,
      UserSectionProgress,
      UserLessonProgress,
      ExerciseSubmission,
      User,
    ]),
  ],
  controllers: [UserProgressController],
  providers: [UserProgressService],
  exports: [UserProgressService],
})
export class UserProgressModule {}