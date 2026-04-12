"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningPathPremiumModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const learning_path_controller_1 = require("./learning-path.controller");
const learning_path_service_1 = require("./learning-path.service");
const user_roadmap_entity_1 = require("../onboarding/entities/user-roadmap.entity");
const course_section_entity_1 = require("../course_premium/entities/course-section.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
const roadmap_update_log_entity_1 = require("../placement/entities/roadmap-update-log.entity");
const assessment_result_entity_1 = require("../placement/entities/assessment-result.entity");
let LearningPathPremiumModule = class LearningPathPremiumModule {
};
exports.LearningPathPremiumModule = LearningPathPremiumModule;
exports.LearningPathPremiumModule = LearningPathPremiumModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([user_roadmap_entity_1.UserRoadmap, course_section_entity_1.CourseSection, course_entity_1.Course, roadmap_update_log_entity_1.RoadmapUpdateLog, assessment_result_entity_1.AssessmentResult], 'premium'),
        ],
        controllers: [learning_path_controller_1.LearningPathController],
        providers: [learning_path_service_1.LearningPathService],
        exports: [learning_path_service_1.LearningPathService],
    })
], LearningPathPremiumModule);
//# sourceMappingURL=learning-path.module.js.map