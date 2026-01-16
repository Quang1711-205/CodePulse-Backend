import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { User } from 'src/entities/user.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserStreak } from 'src/entities/user-streaks.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { UserBadge } from 'src/entities/user-badges.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { UserActivityLog } from 'src/entities/user-activity-logs.entity';
import { UserChallenge } from 'src/entities/user-challenges.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GlobalLeaderboard } from 'src/entities/global-leaderboard.entity';
import { WeeklyLeaderboard } from 'src/entities/weekly-leaderboard.entity';
import { Notification } from 'src/entities/notification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserLessonProgress,
      UserPathProgress,
      UserStreak,
      ExerciseSubmission,
      UserBadge,
      LearningPath,
      Notification,
      UserActivityLog,
      UserChallenge,
      XpTransaction,
      GlobalLeaderboard,
      WeeklyLeaderboard,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}