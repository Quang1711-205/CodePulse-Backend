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
var OnboardingController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnboardingController = void 0;
const common_1 = require("@nestjs/common");
const onboarding_service_1 = require("./onboarding.service");
const onboarding_dto_1 = require("./dto/onboarding.dto");
let OnboardingController = OnboardingController_1 = class OnboardingController {
    constructor(onboardingService) {
        this.onboardingService = onboardingService;
        this.logger = new common_1.Logger(OnboardingController_1.name);
    }
    getQuestions(courseId) {
        return this.onboardingService.getQuestions(courseId);
    }
    getStatus(courseId, userId) {
        return this.onboardingService.getOnboardingStatus(userId, courseId);
    }
    submitQuiz(courseId, dto) {
        this.logger.log(`[submit] courseId=${courseId} userId=${dto.user_id} knowledge=${JSON.stringify(dto.knowledge)}`);
        return this.onboardingService.submitQuiz(courseId, dto);
    }
    getRoadmap(courseId, userId) {
        return this.onboardingService.getRoadmap(userId, courseId);
    }
    confirmRoadmap(courseId, userId, skipPlacement) {
        return this.onboardingService.confirmRoadmap(userId, courseId, skipPlacement);
    }
};
exports.OnboardingController = OnboardingController;
__decorate([
    (0, common_1.Get)(':courseId/questions'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], OnboardingController.prototype, "getQuestions", null);
__decorate([
    (0, common_1.Get)(':courseId/status'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], OnboardingController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)(':courseId/submit'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, onboarding_dto_1.SubmitOnboardingDto]),
    __metadata("design:returntype", void 0)
], OnboardingController.prototype, "submitQuiz", null);
__decorate([
    (0, common_1.Get)(':courseId/roadmap'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], OnboardingController.prototype, "getRoadmap", null);
__decorate([
    (0, common_1.Post)(':courseId/confirm'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('user_id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)('skip_placement')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Boolean]),
    __metadata("design:returntype", void 0)
], OnboardingController.prototype, "confirmRoadmap", null);
exports.OnboardingController = OnboardingController = OnboardingController_1 = __decorate([
    (0, common_1.Controller)('onboarding'),
    __metadata("design:paramtypes", [onboarding_service_1.OnboardingService])
], OnboardingController);
//# sourceMappingURL=onboarding.controller.js.map