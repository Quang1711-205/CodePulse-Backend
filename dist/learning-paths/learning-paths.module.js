"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningPathsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const learning_paths_controller_1 = require("./learning-paths.controller");
const learning_paths_service_1 = require("./learning-paths.service");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const path_sections_entity_1 = require("../entities/path-sections.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_section_progress_entity_1 = require("../entities/user-section-progress.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
let LearningPathsModule = class LearningPathsModule {
};
exports.LearningPathsModule = LearningPathsModule;
exports.LearningPathsModule = LearningPathsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                learning_path_entity_1.LearningPath,
                path_sections_entity_1.PathSection,
                user_path_progress_entity_1.UserPathProgress,
                user_section_progress_entity_1.UserSectionProgress,
                lesson_entity_1.Lesson,
            ]),
        ],
        controllers: [learning_paths_controller_1.LearningPathsController],
        providers: [learning_paths_service_1.LearningPathsService],
        exports: [learning_paths_service_1.LearningPathsService],
    })
], LearningPathsModule);
//# sourceMappingURL=learning-paths.module.js.map