"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserProfileModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_profile_controller_1 = require("./user-profile.controller");
const user_profile_service_1 = require("./user-profile.service");
const user_entity_1 = require("../entities/user.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_streaks_entity_1 = require("../entities/user-streaks.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_badges_entity_1 = require("../entities/user-badges.entity");
const badges_entity_1 = require("../entities/badges.entity");
const user_activity_logs_entity_1 = require("../entities/user-activity-logs.entity");
const global_leaderboard_entity_1 = require("../entities/global-leaderboard.entity");
const weekly_leaderboard_entity_1 = require("../entities/weekly-leaderboard.entity");
const review_quiz_attempts_entity_1 = require("../entities/review-quiz-attempts.entity");
const user_challenges_entity_1 = require("../entities/user-challenges.entity");
const exercise_comments_entity_1 = require("../entities/exercise-comments.entity");
let UserProfileModule = class UserProfileModule {
};
exports.UserProfileModule = UserProfileModule;
exports.UserProfileModule = UserProfileModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                user_lesson_progress_entity_1.UserLessonProgress,
                user_path_progress_entity_1.UserPathProgress,
                user_streaks_entity_1.UserStreak,
                exercise_submissions_entity_1.ExerciseSubmission,
                user_badges_entity_1.UserBadge,
                badges_entity_1.Badge,
                user_activity_logs_entity_1.UserActivityLog,
                global_leaderboard_entity_1.GlobalLeaderboard,
                weekly_leaderboard_entity_1.WeeklyLeaderboard,
                review_quiz_attempts_entity_1.ReviewQuizAttempt,
                user_challenges_entity_1.UserChallenge,
                exercise_comments_entity_1.ExerciseComment,
            ]),
        ],
        controllers: [user_profile_controller_1.UserProfileController],
        providers: [user_profile_service_1.UserProfileService],
        exports: [user_profile_service_1.UserProfileService],
    })
], UserProfileModule);
//# sourceMappingURL=user-profile.module.js.map