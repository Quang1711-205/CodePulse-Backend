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
exports.LessonsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
const lessons_service_1 = require("./lessons.service");
let LessonsController = class LessonsController {
    constructor(lessonsService) {
        this.lessonsService = lessonsService;
    }
    async getLessonsBySection(sectionId, req) {
        return this.lessonsService.getLessonsBySection(sectionId, req.user.userId);
    }
    async getLessonDetail(lessonId, req) {
        return this.lessonsService.getLessonDetail(lessonId, req.user.userId);
    }
    async getLessonContent(lessonId, req) {
        return this.lessonsService.getLessonContent(lessonId, req.user.userId);
    }
    async getLessonExercises(lessonId, req) {
        return this.lessonsService.getLessonExercises(lessonId, req.user.userId);
    }
    async getLessonProgress(lessonId, req) {
        return this.lessonsService.getLessonProgress(lessonId, req.user.userId);
    }
    async startLesson(lessonId, req) {
        return this.lessonsService.startLesson(lessonId, req.user.userId);
    }
    async markTheoryViewed(lessonId, req) {
        return this.lessonsService.markTheoryViewed(lessonId, req.user.userId);
    }
    async getNextLesson(lessonId) {
        return this.lessonsService.getNextLesson(lessonId);
    }
    async getPreviousLesson(lessonId) {
        return this.lessonsService.getPreviousLesson(lessonId);
    }
};
exports.LessonsController = LessonsController;
__decorate([
    (0, common_1.Get)('sections/:sectionId'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('sectionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getLessonsBySection", null);
__decorate([
    (0, common_1.Get)(':lessonId'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getLessonDetail", null);
__decorate([
    (0, common_1.Get)(':lessonId/content'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getLessonContent", null);
__decorate([
    (0, common_1.Get)(':lessonId/exercises'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getLessonExercises", null);
__decorate([
    (0, common_1.Get)(':lessonId/progress'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getLessonProgress", null);
__decorate([
    (0, common_1.Post)(':lessonId/start'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "startLesson", null);
__decorate([
    (0, common_1.Post)(':lessonId/mark-theory-viewed'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "markTheoryViewed", null);
__decorate([
    (0, common_1.Get)(':lessonId/next'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getNextLesson", null);
__decorate([
    (0, common_1.Get)(':lessonId/previous'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "getPreviousLesson", null);
exports.LessonsController = LessonsController = __decorate([
    (0, common_1.Controller)('lessons'),
    __metadata("design:paramtypes", [lessons_service_1.LessonsService])
], LessonsController);
//# sourceMappingURL=lessons.controller.js.map