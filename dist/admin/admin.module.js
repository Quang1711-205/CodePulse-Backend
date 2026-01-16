"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
const admin_statistics_controller_1 = require("./controllers/admin-statistics.controller");
const admin_users_controller_1 = require("./controllers/admin-users.controller");
const admin_courses_controller_1 = require("./controllers/admin-courses.controller");
const admin_exercises_controller_1 = require("./controllers/admin-exercises.controller");
const admin_statistics_service_1 = require("./services/admin-statistics.service");
const admin_users_services_1 = require("./services/admin-users.services");
const admin_courses_service_1 = require("./services/admin-courses.service");
const admin_exercises_service_1 = require("./services/admin-exercises.service");
const user_entity_1 = require("../entities/user.entity");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const notification_entity_1 = require("../entities/notification.entity");
const user_goal_entity_1 = require("../entities/user-goal.entity");
const xp_transactions_entity_1 = require("../entities/xp-transactions.entity");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                learning_path_entity_1.LearningPath,
                path_sections_entity_1.PathSection,
                lesson_entity_1.Lesson,
                exercise_entity_1.Exercise,
                exercise_submissions_entity_1.ExerciseSubmission,
                user_path_progress_entity_1.UserPathProgress,
                user_section_progress_entity_1.UserSectionProgress,
                user_lesson_progress_entity_1.UserLessonProgress,
                xp_transactions_entity_1.XpTransaction,
                notification_entity_1.Notification,
                user_goal_entity_1.UserGoal,
            ]),
        ],
        controllers: [
            admin_controller_1.AdminController,
            admin_statistics_controller_1.AdminStatisticsController,
            admin_users_controller_1.AdminUsersController,
            admin_courses_controller_1.AdminCoursesController,
            admin_exercises_controller_1.AdminExercisesController,
        ],
        providers: [
            admin_service_1.AdminService,
            admin_statistics_service_1.AdminStatisticsService,
            admin_users_services_1.AdminUsersService,
            admin_courses_service_1.AdminCoursesService,
            admin_exercises_service_1.AdminExercisesService,
        ],
        exports: [admin_service_1.AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map