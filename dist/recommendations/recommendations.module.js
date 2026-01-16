"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const recommendations_controller_1 = require("./recommendations.controller");
const recommendations_service_1 = require("./recommendations.service");
const user_entity_1 = require("../entities/user.entity");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
let RecommendationsModule = class RecommendationsModule {
};
exports.RecommendationsModule = RecommendationsModule;
exports.RecommendationsModule = RecommendationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                learning_path_entity_1.LearningPath,
                lesson_entity_1.Lesson,
                exercise_entity_1.Exercise,
                user_path_progress_entity_1.UserPathProgress,
                user_lesson_progress_entity_1.UserLessonProgress,
                exercise_submissions_entity_1.ExerciseSubmission,
            ]),
        ],
        controllers: [recommendations_controller_1.RecommendationsController],
        providers: [recommendations_service_1.RecommendationsService],
        exports: [recommendations_service_1.RecommendationsService],
    })
], RecommendationsModule);
//# sourceMappingURL=recommendations.module.js.map