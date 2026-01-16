import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { ReviewQuizAttempt } from 'src/entities/review-quiz-attempts.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserLessonProgress,
      UserPathProgress,
      UserStreak,
      ExerciseSubmission,
      XpTransaction,
      GlobalLeaderboard,
      WeeklyLeaderboard,
      ReviewQuizAttempt,
      Exercise,
      PathSection,
      Lesson,
    ]),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
  exports: [StatisticsService],
})
export class StatisticsModule {}