"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatisticsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const statistics_controller_1 = require("./statistics.controller");
const statistics_service_1 = require("./statistics.service");
const user_entity_1 = require("../entities/user.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_streaks_entity_1 = require("../entities/user-streaks.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const xp_transactions_entity_1 = require("../entities/xp-transactions.entity");
const global_leaderboard_entity_1 = require("../entities/global-leaderboard.entity");
const weekly_leaderboard_entity_1 = require("../entities/weekly-leaderboard.entity");
const review_quiz_attempts_entity_1 = require("../entities/review-quiz-attempts.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
let StatisticsModule = class StatisticsModule {
};
exports.StatisticsModule = StatisticsModule;
exports.StatisticsModule = StatisticsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                user_lesson_progress_entity_1.UserLessonProgress,
                user_path_progress_entity_1.UserPathProgress,
                user_streaks_entity_1.UserStreak,
                exercise_submissions_entity_1.ExerciseSubmission,
                xp_transactions_entity_1.XpTransaction,
                global_leaderboard_entity_1.GlobalLeaderboard,
                weekly_leaderboard_entity_1.WeeklyLeaderboard,
                review_quiz_attempts_entity_1.ReviewQuizAttempt,
                exercise_entity_1.Exercise,
                path_sections_entity_1.PathSection,
                lesson_entity_1.Lesson,
            ]),
        ],
        controllers: [statistics_controller_1.StatisticsController],
        providers: [statistics_service_1.StatisticsService],
        exports: [statistics_service_1.StatisticsService],
    })
], StatisticsModule);
//# sourceMappingURL=statistics.module.js.map