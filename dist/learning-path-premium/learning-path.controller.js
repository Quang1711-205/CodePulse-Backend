"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var LearningPathController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningPathController = void 0;
const common_1 = require("@nestjs/common");
const learning_path_service_1 = require("./learning-path.service");
const learning_path_dto_1 = require("./dto/learning-path.dto");
let LearningPathController = LearningPathController_1 = class LearningPathController {
    constructor(learningPathService) {
        this.learningPathService = learningPathService;
        this.logger = new common_1.Logger(LearningPathController_1.name);
    }
    getLearningPath(courseId, userId) {
        return this.learningPathService.getLearningPath(courseId, userId);
    }
    updateRoadmap(courseId, dto) {
        this.logger.log(`[update] courseId=${courseId} userId=${dto.user_id} trigger=${dto.trigger}`);
        return this.learningPathService.updateRoadmap(courseId, dto);
    }
    getNext(courseId, userId, currentSectionId, currentLessonId) {
        return this.learningPathService.getNext(courseId, userId, currentSectionId ? parseInt(currentSectionId) : undefined, currentLessonId ? parseInt(currentLessonId) : undefined);
    }
    getHistory(courseId, userId) {
        return this.learningPathService.getUpdateHistory(courseId, userId);
    }
};
exports.LearningPathController = LearningPathController;
__decorate([
    (0, common_1.Get)(':courseId'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LearningPathController.prototype, "getLearningPath", null);
__decorate([
    (0, common_1.Post)(':courseId/update-roadmap'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, learning_path_dto_1.UpdateRoadmapDto]),
    __metadata("design:returntype", void 0)
], LearningPathController.prototype, "updateRoadmap", null);
__decorate([
    (0, common_1.Get)(':courseId/next'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('currentSectionId')),
    __param(3, (0, common_1.Query)('currentLessonId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String]),
    __metadata("design:returntype", void 0)
], LearningPathController.prototype, "getNext", null);
__decorate([
    (0, common_1.Get)(':courseId/history'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LearningPathController.prototype, "getHistory", null);
exports.LearningPathController = LearningPathController = LearningPathController_1 = __decorate([
    (0, common_1.Controller)('learning-path'),
    __metadata("design:paramtypes", [learning_path_service_1.LearningPathService])
], LearningPathController);
//# sourceMappingURL=learning-path.controller.js.map