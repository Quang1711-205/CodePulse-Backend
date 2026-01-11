"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PathsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const paths_controller_1 = require("./paths.controller");
const paths_service_1 = require("./paths.service");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_exercise_entity_1 = require("../entities/user-exercise.entity");
let PathsModule = class PathsModule {
};
exports.PathsModule = PathsModule;
exports.PathsModule = PathsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([learning_path_entity_1.LearningPath, lesson_entity_1.Lesson, exercise_entity_1.Exercise, user_exercise_entity_1.UserExercise])],
        controllers: [paths_controller_1.PathsController],
        providers: [paths_service_1.PathsService],
    })
], PathsModule);
//# sourceMappingURL=paths.module.js.map