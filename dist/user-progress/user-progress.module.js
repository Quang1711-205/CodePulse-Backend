"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserProgressModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_progress_controller_1 = require("./user-progress.controller");
const user_progress_service_1 = require("./user-progress.service");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const user_entity_1 = require("../entities/user.entity");
let UserProgressModule = class UserProgressModule {
};
exports.UserProgressModule = UserProgressModule;
exports.UserProgressModule = UserProgressModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                learning_path_entity_1.LearningPath,
                path_sections_entity_1.PathSection,
                lesson_entity_1.Lesson,
                exercise_entity_1.Exercise,
                user_path_progress_entity_1.UserPathProgress,
                user_section_progress_entity_1.UserSectionProgress,
                user_lesson_progress_entity_1.UserLessonProgress,
                exercise_submissions_entity_1.ExerciseSubmission,
                user_entity_1.User,
            ]),
        ],
        controllers: [user_progress_controller_1.UserProgressController],
        providers: [user_progress_service_1.UserProgressService],
        exports: [user_progress_service_1.UserProgressService],
    })
], UserProgressModule);
//# sourceMappingURL=user-progress.module.js.map