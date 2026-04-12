// src/entities/users.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, Index, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { UserPathProgress } from './user-path-progress.entity';
import { UserSectionProgress } from './user-section-progress.entity';
import { UserLessonProgress } from './user-lesson-progress.entity';
import { ExerciseSubmission } from './exercise-submissions.entity';
import { ReviewQuizAttempt } from './review-quiz-attempts.entity';
import { AssessmentAttempt } from './assessment-attempts.entity';
import { UserChallenge } from './user-challenges.entity';
import { UserBadge } from './user-badges.entity';
import { UserStreak } from './user-streaks.entity';
import { GlobalLeaderboard } from './global-leaderboard.entity';
import { WeeklyLeaderboard } from './weekly-leaderboard.entity';
import { XpTransaction } from './xp-transactions.entity';
import { ChatHistory } from './chat-history.entity';
import { HintUsage } from './hint-usage.entity';
import { ExerciseComment } from './exercise-comments.entity';
import { CommentLike } from './comment-likes.entity';
import { CourseRating } from './course-ratings.entity';
import { UserActivityLog } from './user-activity-logs.entity';
import { Exercise } from './exercise.entity';
import { UserExercise } from './user-exercise.entity';
import { LearningPath } from './learning-path.entity';
import { ManyToOne, JoinColumn } from 'typeorm';

@Entity('users')
@Index(['total_xp'])
@Index(['username'])
export class User {
  @PrimaryGeneratedColumn()
  user_id: number;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ unique: true, length: 100 })
  email: string;

  @Column({ length: 255 })
  password_hash: string;

  @Column({ length: 100, nullable: true })
  full_name: string;

  @Column({ length: 255, nullable: true })
  avatar_url: string;

  @Column({ type: 'int', default: 0 })
  total_xp: number;

  @Column({ type: 'int', default: 0 })
  hint_points: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  last_login: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ default: 'user' })
  role: string;

  @Column({ type: 'int', default: 1 })
  level: number;

  @Column({ type: 'int', default: 0 })
  current_streak: number;

  @Column({ type: 'int', nullable: true })
  learning_path_id: number;  

  // Relations
  @OneToMany(() => Exercise, exercise => exercise.user)
  exercises: Exercise[];

  @OneToMany(() => UserExercise, ue => ue.user)
  userExercises: UserExercise[];

  @ManyToOne(() => LearningPath, path => path.users)
  @JoinColumn({ name: 'learning_path_id' })
  learningPath: LearningPath;
  
  @OneToMany(() => ExerciseSubmission, sub => sub.user)
  submissions: ExerciseSubmission[];

  @OneToMany(() => UserPathProgress, progress => progress.user)
  path_progresses: UserPathProgress[];

  @OneToMany(() => UserSectionProgress, progress => progress.user)
  section_progresses: UserSectionProgress[];

  @OneToMany(() => UserLessonProgress, progress => progress.user)
  lesson_progresses: UserLessonProgress[];

  @OneToMany(() => ExerciseSubmission, submission => submission.user)
  exercise_submissions: ExerciseSubmission[];

  @OneToMany(() => ReviewQuizAttempt, attempt => attempt.user)
  quiz_attempts: ReviewQuizAttempt[];

  @OneToMany(() => AssessmentAttempt, attempt => attempt.user)
  assessment_attempts: AssessmentAttempt[];

  @OneToMany(() => UserChallenge, challenge => challenge.user)
  challenges: UserChallenge[];

  @OneToMany(() => UserBadge, badge => badge.user)
  badges: UserBadge[];

  @OneToMany(() => UserStreak, streak => streak.user)
  streak: UserStreak;

  @OneToMany(() => GlobalLeaderboard, leaderboard => leaderboard.user)
  global_leaderboard: GlobalLeaderboard;

  @OneToMany(() => WeeklyLeaderboard, leaderboard => leaderboard.user)
  weekly_leaderboards: WeeklyLeaderboard[];

  @OneToMany(() => XpTransaction, transaction => transaction.user)
  xp_transactions: XpTransaction[];

  @OneToMany(() => ChatHistory, history => history.user)
  chat_histories: ChatHistory[];

  @OneToMany(() => HintUsage, usage => usage.user)
  hint_usages: HintUsage[];

  @OneToMany(() => ExerciseComment, comment => comment.user)
  comments: ExerciseComment[];

  @OneToMany(() => CommentLike, like => like.user)
  comment_likes: CommentLike[];

  @OneToMany(() => CourseRating, rating => rating.user)
  ratings: CourseRating[];

  @OneToMany(() => UserActivityLog, log => log.user)
  activity_logs: UserActivityLog[];
}