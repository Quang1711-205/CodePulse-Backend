"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const typeorm_1 = require("typeorm");
const user_path_progress_entity_1 = require("./user-path-progress.entity");
const user_section_progress_entity_1 = require("./user-section-progress.entity");
const user_lesson_progress_entity_1 = require("./user-lesson-progress.entity");
const exercise_submissions_entity_1 = require("./exercise-submissions.entity");
const review_quiz_attempts_entity_1 = require("./review-quiz-attempts.entity");
const assessment_attempts_entity_1 = require("./assessment-attempts.entity");
const user_challenges_entity_1 = require("./user-challenges.entity");
const user_badges_entity_1 = require("./user-badges.entity");
const user_streaks_entity_1 = require("./user-streaks.entity");
const global_leaderboard_entity_1 = require("./global-leaderboard.entity");
const weekly_leaderboard_entity_1 = require("./weekly-leaderboard.entity");
const xp_transactions_entity_1 = require("./xp-transactions.entity");
const chat_history_entity_1 = require("./chat-history.entity");
const hint_usage_entity_1 = require("./hint-usage.entity");
const exercise_comments_entity_1 = require("./exercise-comments.entity");
const comment_likes_entity_1 = require("./comment-likes.entity");
const course_ratings_entity_1 = require("./course-ratings.entity");
const user_activity_logs_entity_1 = require("./user-activity-logs.entity");
const exercise_entity_1 = require("./exercise.entity");
const user_exercise_entity_1 = require("./user-exercise.entity");
const learning_path_entity_1 = require("./learning-path.entity");
const typeorm_2 = require("typeorm");
let User = class User {
};
exports.User = User;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], User.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 50 }),
    __metadata("design:type", String)
], User.prototype, "username", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 100 }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255 }),
    __metadata("design:type", String)
], User.prototype, "password_hash", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], User.prototype, "full_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, nullable: true }),
    __metadata("design:type", String)
], User.prototype, "avatar_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], User.prototype, "total_xp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], User.prototype, "hint_points", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], User.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], User.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], User.prototype, "last_login", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'user' }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], User.prototype, "level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], User.prototype, "current_streak", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], User.prototype, "learning_path_id", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_entity_1.Exercise, exercise => exercise.user),
    __metadata("design:type", Array)
], User.prototype, "exercises", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_exercise_entity_1.UserExercise, ue => ue.user),
    __metadata("design:type", Array)
], User.prototype, "userExercises", void 0);
__decorate([
    (0, typeorm_2.ManyToOne)(() => learning_path_entity_1.LearningPath, path => path.users),
    (0, typeorm_2.JoinColumn)({ name: 'learning_path_id' }),
    __metadata("design:type", learning_path_entity_1.LearningPath)
], User.prototype, "learningPath", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_submissions_entity_1.ExerciseSubmission, sub => sub.user),
    __metadata("design:type", Array)
], User.prototype, "submissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_path_progress_entity_1.UserPathProgress, progress => progress.user),
    __metadata("design:type", Array)
], User.prototype, "path_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_section_progress_entity_1.UserSectionProgress, progress => progress.user),
    __metadata("design:type", Array)
], User.prototype, "section_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_lesson_progress_entity_1.UserLessonProgress, progress => progress.user),
    __metadata("design:type", Array)
], User.prototype, "lesson_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_submissions_entity_1.ExerciseSubmission, submission => submission.user),
    __metadata("design:type", Array)
], User.prototype, "exercise_submissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_attempts_entity_1.ReviewQuizAttempt, attempt => attempt.user),
    __metadata("design:type", Array)
], User.prototype, "quiz_attempts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => assessment_attempts_entity_1.AssessmentAttempt, attempt => attempt.user),
    __metadata("design:type", Array)
], User.prototype, "assessment_attempts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_challenges_entity_1.UserChallenge, challenge => challenge.user),
    __metadata("design:type", Array)
], User.prototype, "challenges", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_badges_entity_1.UserBadge, badge => badge.user),
    __metadata("design:type", Array)
], User.prototype, "badges", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_streaks_entity_1.UserStreak, streak => streak.user),
    __metadata("design:type", user_streaks_entity_1.UserStreak)
], User.prototype, "streak", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => global_leaderboard_entity_1.GlobalLeaderboard, leaderboard => leaderboard.user),
    __metadata("design:type", global_leaderboard_entity_1.GlobalLeaderboard)
], User.prototype, "global_leaderboard", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => weekly_leaderboard_entity_1.WeeklyLeaderboard, leaderboard => leaderboard.user),
    __metadata("design:type", Array)
], User.prototype, "weekly_leaderboards", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => xp_transactions_entity_1.XpTransaction, transaction => transaction.user),
    __metadata("design:type", Array)
], User.prototype, "xp_transactions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chat_history_entity_1.ChatHistory, history => history.user),
    __metadata("design:type", Array)
], User.prototype, "chat_histories", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => hint_usage_entity_1.HintUsage, usage => usage.user),
    __metadata("design:type", Array)
], User.prototype, "hint_usages", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_comments_entity_1.ExerciseComment, comment => comment.user),
    __metadata("design:type", Array)
], User.prototype, "comments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => comment_likes_entity_1.CommentLike, like => like.user),
    __metadata("design:type", Array)
], User.prototype, "comment_likes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => course_ratings_entity_1.CourseRating, rating => rating.user),
    __metadata("design:type", Array)
], User.prototype, "ratings", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_activity_logs_entity_1.UserActivityLog, log => log.user),
    __metadata("design:type", Array)
], User.prototype, "activity_logs", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)('users'),
    (0, typeorm_1.Index)(['total_xp']),
    (0, typeorm_1.Index)(['username'])
], User);
//# sourceMappingURL=user.entity.js.map