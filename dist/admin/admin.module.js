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
const admin_statistics_controller_1 = require("./controllers/admin-statistics.controller");
const admin_users_controller_1 = require("./controllers/admin-users.controller");
const admin_courses_controller_1 = require("./controllers/admin-courses.controller");
const admin_exercises_controller_1 = require("./controllers/admin-exercises.controller");
const admin_sections_controller_1 = require("./controllers/admin-sections.controller");
const admin_lessons_controller_1 = require("./controllers/admin-lessons.controller");
const admin_exercise_details_controller_1 = require("./controllers/admin-exercise-details.controller");
const admin_knowledge_base_controller_1 = require("./controllers/admin-knowledge-base.controller");
const admin_service_1 = require("./admin.service");
const admin_statistics_service_1 = require("./services/admin-statistics.service");
const admin_users_services_1 = require("./services/admin-users.services");
const admin_courses_service_1 = require("./services/admin-courses.service");
const admin_exercises_service_1 = require("./services/admin-exercises.service");
const admin_sections_service_1 = require("./services/admin-sections.service");
const admin_lessons_service_1 = require("./services/admin-lessons.service");
const admin_exercise_details_service_1 = require("./services/admin-exercise-details.service");
const admin_knowledge_base_service_1 = require("./services/admin-knowledge-base.service");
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
const ai_token_usage_entity_1 = require("../entities/ai-token-usage.entity");
const emotion_session_summary_entity_1 = require("../emotion_analytics/entities/emotion-session-summary.entity");
const user_activity_logs_entity_1 = require("../entities/user-activity-logs.entity");
const test_case_entity_1 = require("../entities/test-case.entity");
const common_mistakes_entity_1 = require("../entities/common-mistakes.entity");
const exercise_steps_entity_1 = require("../entities/exercise-steps.entity");
const exercise_solution_entity_1 = require("../entities/exercise-solution.entity");
const ai_chat_history_entity_1 = require("../entities/ai-chat-history.entity");
const chatbot_knowledge_base_entity_1 = require("../entities/chatbot-knowledge-base.entity");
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
                ai_token_usage_entity_1.AiTokenUsage,
                emotion_session_summary_entity_1.EmotionSessionSummary,
                user_activity_logs_entity_1.UserActivityLog,
                test_case_entity_1.TestCase,
                common_mistakes_entity_1.CommonMistake,
                exercise_steps_entity_1.ExerciseStep,
                exercise_solution_entity_1.ExerciseSolution,
                ai_chat_history_entity_1.AiChatHistory,
                chatbot_knowledge_base_entity_1.ChatbotKnowledgeBase,
            ]),
        ],
        controllers: [
            admin_controller_1.AdminController,
            admin_statistics_controller_1.AdminStatisticsController,
            admin_users_controller_1.AdminUsersController,
            admin_courses_controller_1.AdminCoursesController,
            admin_exercises_controller_1.AdminExercisesController,
            admin_sections_controller_1.AdminSectionsController,
            admin_lessons_controller_1.AdminLessonsController,
            admin_exercise_details_controller_1.AdminExerciseDetailsController,
            admin_knowledge_base_controller_1.AdminKnowledgeBaseController,
        ],
        providers: [
            admin_service_1.AdminService,
            admin_statistics_service_1.AdminStatisticsService,
            admin_users_services_1.AdminUsersService,
            admin_courses_service_1.AdminCoursesService,
            admin_exercises_service_1.AdminExercisesService,
            admin_sections_service_1.AdminSectionsService,
            admin_lessons_service_1.AdminLessonsService,
            admin_exercise_details_service_1.AdminExerciseDetailsService,
            admin_knowledge_base_service_1.AdminKnowledgeBaseService,
        ],
        exports: [admin_service_1.AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map