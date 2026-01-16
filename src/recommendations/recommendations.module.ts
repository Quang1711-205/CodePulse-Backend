import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';
import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      LearningPath,
      Lesson,
      Exercise,
      UserPathProgress,
      UserLessonProgress,
      ExerciseSubmission,
    ]),
  ],
  controllers: [RecommendationsController],
  providers: [RecommendationsService],
  exports: [RecommendationsService],
})
export class RecommendationsModule {}