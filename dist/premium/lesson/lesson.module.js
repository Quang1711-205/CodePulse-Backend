"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const lesson_controller_1 = require("./lesson.controller");
const lesson_service_1 = require("./lesson.service");
const lesson_entity_1 = require("./entities/lesson.entity");
const exercise_entity_1 = require("./entities/exercise.entity");
const user_lesson_progress_entity_1 = require("./entities/user-lesson-progress.entity");
const user_section_progress_entity_1 = require("./entities/user-section-progress.entity");
const code_submission_entity_1 = require("./entities/code-submission.entity");
let LessonModule = class LessonModule {
};
exports.LessonModule = LessonModule;
exports.LessonModule = LessonModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([lesson_entity_1.Lesson, exercise_entity_1.Exercise, user_lesson_progress_entity_1.UserLessonProgress, user_section_progress_entity_1.UserSectionProgress, code_submission_entity_1.CodeSubmission], 'premium'),
            axios_1.HttpModule.register({
                timeout: 65_000,
                maxRedirects: 3,
            }),
        ],
        controllers: [lesson_controller_1.LessonController],
        providers: [lesson_service_1.LessonService],
        exports: [lesson_service_1.LessonService],
    })
], LessonModule);
//# sourceMappingURL=lesson.module.js.map