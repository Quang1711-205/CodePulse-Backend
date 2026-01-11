import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';
import { Lesson } from '../entities/lesson.entity';
import { PathSection } from '../entities/path-sections.entity';
import { Exercise } from '../entities/exercise.entity';
import { UserLessonProgress } from '../entities/user-lesson-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { ExerciseSubmission } from '../entities/exercise-submissions.entity';
import { LessonReviewQuiz } from '../entities/lesson-review-quizzes.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Lesson,
      PathSection,
      Exercise,
      UserLessonProgress,
      UserSectionProgress,
      UserPathProgress,
      ExerciseSubmission,
      LessonReviewQuiz,
    ]),
  ],
  controllers: [LessonsController],
  providers: [LessonsService],
  exports: [LessonsService],
})
export class LessonsModule {}