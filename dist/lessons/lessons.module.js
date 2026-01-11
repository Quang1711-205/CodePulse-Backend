"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const lessons_controller_1 = require("./lessons.controller");
const lessons_service_1 = require("./lessons.service");
const lesson_entity_1 = require("../entities/lesson.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
const lesson_review_quizzes_entity_1 = require("../entities/lesson-review-quizzes.entity");
let LessonsModule = class LessonsModule {
};
exports.LessonsModule = LessonsModule;
exports.LessonsModule = LessonsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                lesson_entity_1.Lesson,
                path_sections_entity_1.PathSection,
                exercise_entity_1.Exercise,
                user_lesson_progress_entity_1.UserLessonProgress,
                user_section_progress_entity_1.UserSectionProgress,
                user_path_progress_entity_1.UserPathProgress,
                exercise_submissions_entity_1.ExerciseSubmission,
                lesson_review_quizzes_entity_1.LessonReviewQuiz,
            ]),
        ],
        controllers: [lessons_controller_1.LessonsController],
        providers: [lessons_service_1.LessonsService],
        exports: [lessons_service_1.LessonsService],
    })
], LessonsModule);
//# sourceMappingURL=lessons.module.js.map