import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserProfileController } from './user-profile.controller';
import { UserProfileService } from './user-profile.service';
import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserBadge } from 'src/entities/user-badges.entity';
import { Badge } from 'src/entities/badges.entity';
import { UserActivityLog } from 'src/entities/user-activity-logs.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { ReviewQuizAttempt } from 'src/entities/review-quiz-attempts.entity';
import { UserChallenge } from 'src/entities/user-challenges.entity';
import { ExerciseComment } from 'src/entities/exercise-comments.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserLessonProgress,
      UserPathProgress,
      UserStreak,
      ExerciseSubmission,
      UserBadge,
      Badge,
      UserActivityLog,
      GlobalLeaderboard,
      WeeklyLeaderboard,
      ReviewQuizAttempt,
      UserChallenge,
      ExerciseComment,
    ]),
  ],
  controllers: [UserProfileController],
  providers: [UserProfileService],
  exports: [UserProfileService],
})
export class UserProfileModule {}