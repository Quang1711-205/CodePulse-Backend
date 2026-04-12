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
var PlacementController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlacementController = void 0;
const common_1 = require("@nestjs/common");
const placement_service_1 = require("./placement.service");
const code_judge_service_1 = require("./code-judge.service");
const placement_dto_1 = require("./dto/placement.dto");
let PlacementController = PlacementController_1 = class PlacementController {
    constructor(placementService, judgeService) {
        this.placementService = placementService;
        this.judgeService = judgeService;
        this.logger = new common_1.Logger(PlacementController_1.name);
    }
    async runCode(body) {
        return this.judgeService.runCode(body.code, body.language, body.input ?? '');
    }
    async judgeHealth() {
        const alive = await this.judgeService.healthCheck();
        return {
            judge_server: alive ? 'online' : 'offline',
            message: alive
                ? 'Compiler service đang hoạt động bình thường.'
                : 'Compiler service không phản hồi. Vui lòng thử lại sau.',
        };
    }
    getPlacementTest(courseId, userId) {
        return this.placementService.getPlacementTest(courseId, userId);
    }
    submitPlacement(courseId, dto, authHeader) {
        const token = authHeader?.startsWith('Bearer ')
            ? authHeader.slice(7)
            : authHeader;
        this.logger.log(`[submit] courseId=${courseId} userId=${dto.user_id} ` +
            `answers=${dto.answers.length} timeSec=${dto.total_time_sec ?? '?'} tokenPresent=${!!token}`);
        return this.placementService.submitPlacement(courseId, dto, token);
    }
    skipPlacement(courseId, dto) {
        this.logger.log(`[skip] courseId=${courseId} userId=${dto.user_id}`);
        return this.placementService.skipPlacement(courseId, dto);
    }
    getResult(courseId, query) {
        return this.placementService.getResult(courseId, query.user_id, query.result_id);
    }
    getHistory(courseId, userId) {
        return this.placementService.getHistory(courseId, userId);
    }
};
exports.PlacementController = PlacementController;
__decorate([
    (0, common_1.Post)('run'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PlacementController.prototype, "runCode", null);
__decorate([
    (0, common_1.Get)('judge/health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PlacementController.prototype, "judgeHealth", null);
__decorate([
    (0, common_1.Get)(':courseId'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], PlacementController.prototype, "getPlacementTest", null);
__decorate([
    (0, common_1.Post)(':courseId/submit'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, placement_dto_1.SubmitPlacementDto, String]),
    __metadata("design:returntype", void 0)
], PlacementController.prototype, "submitPlacement", null);
__decorate([
    (0, common_1.Post)(':courseId/skip'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, placement_dto_1.SkipPlacementDto]),
    __metadata("design:returntype", void 0)
], PlacementController.prototype, "skipPlacement", null);
__decorate([
    (0, common_1.Get)(':courseId/result'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, placement_dto_1.GetResultQueryDto]),
    __metadata("design:returntype", void 0)
], PlacementController.prototype, "getResult", null);
__decorate([
    (0, common_1.Get)(':courseId/history'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], PlacementController.prototype, "getHistory", null);
exports.PlacementController = PlacementController = PlacementController_1 = __decorate([
    (0, common_1.Controller)('placement'),
    __metadata("design:paramtypes", [placement_service_1.PlacementService,
        code_judge_service_1.CodeJudgeService])
], PlacementController);
//# sourceMappingURL=placement.controller.js.map