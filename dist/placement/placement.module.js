"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlacementModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const placement_controller_1 = require("./placement.controller");
const placement_service_1 = require("./placement.service");
const code_judge_service_1 = require("./code-judge.service");
const assessment_entity_1 = require("./entities/assessment.entity");
const assessment_result_entity_1 = require("./entities/assessment-result.entity");
const roadmap_update_log_entity_1 = require("./entities/roadmap-update-log.entity");
const user_roadmap_entity_1 = require("../onboarding/entities/user-roadmap.entity");
const course_section_entity_1 = require("../course_premium/entities/course-section.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
let PlacementModule = class PlacementModule {
};
exports.PlacementModule = PlacementModule;
exports.PlacementModule = PlacementModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([assessment_entity_1.Assessment, assessment_result_entity_1.AssessmentResult, roadmap_update_log_entity_1.RoadmapUpdateLog, user_roadmap_entity_1.UserRoadmap, course_section_entity_1.CourseSection, course_entity_1.Course], 'premium'),
        ],
        controllers: [placement_controller_1.PlacementController],
        providers: [
            placement_service_1.PlacementService,
            code_judge_service_1.CodeJudgeService,
        ],
        exports: [placement_service_1.PlacementService, code_judge_service_1.CodeJudgeService],
    })
], PlacementModule);
//# sourceMappingURL=placement.module.js.map