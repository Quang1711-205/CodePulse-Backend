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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserProgressController = void 0;
const common_1 = require("@nestjs/common");
const user_progress_service_1 = require("./user-progress.service");
const update_progress_dto_1 = require("./dto/update-progress.dto");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
let UserProgressController = class UserProgressController {
    constructor(userProgressService) {
        this.userProgressService = userProgressService;
    }
    getUserId(req) {
        const userId = req.user?.userId || req.user?.user_id || req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException('User ID not found in token');
        }
        return parseInt(userId);
    }
    async getAllCoursesWithProgress(req) {
        const userId = this.getUserId(req);
        return this.userProgressService.getAllCoursesWithProgress(userId);
    }
    async getCourseDetailWithProgress(pathId, req) {
        const userId = this.getUserId(req);
        return this.userProgressService.getCourseDetailWithProgress(userId, pathId);
    }
    async getLessonDetailWithProgress(lessonId, req) {
        const userId = this.getUserId(req);
        return this.userProgressService.getLessonDetailWithProgress(userId, lessonId);
    }
    async startLesson(dto, req) {
        const userId = this.getUserId(req);
        return this.userProgressService.startLesson(userId, dto);
    }
    async updateLessonProgress(dto, req) {
        const userId = this.getUserId(req);
        return this.userProgressService.updateLessonProgress(userId, dto);
    }
};
exports.UserProgressController = UserProgressController;
__decorate([
    (0, common_1.Get)('courses'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserProgressController.prototype, "getAllCoursesWithProgress", null);
__decorate([
    (0, common_1.Get)('courses/:pathId'),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], UserProgressController.prototype, "getCourseDetailWithProgress", null);
__decorate([
    (0, common_1.Get)('lessons/:lessonId'),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], UserProgressController.prototype, "getLessonDetailWithProgress", null);
__decorate([
    (0, common_1.Post)('lessons/start'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_progress_dto_1.StartLessonDto, Object]),
    __metadata("design:returntype", Promise)
], UserProgressController.prototype, "startLesson", null);
__decorate([
    (0, common_1.Post)('lessons/update'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_progress_dto_1.UpdateLessonProgressDto, Object]),
    __metadata("design:returntype", Promise)
], UserProgressController.prototype, "updateLessonProgress", null);
exports.UserProgressController = UserProgressController = __decorate([
    (0, common_1.Controller)('user-progress'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [user_progress_service_1.UserProgressService])
], UserProgressController);
//# sourceMappingURL=user-progress.controller.js.map