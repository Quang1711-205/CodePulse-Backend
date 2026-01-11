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
exports.LearningPathsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
const learning_paths_service_1 = require("./learning-paths.service");
let LearningPathsController = class LearningPathsController {
    constructor(learningPathsService) {
        this.learningPathsService = learningPathsService;
    }
    async getAllPaths(difficulty, sort) {
        return this.learningPathsService.getAllPaths(difficulty, sort);
    }
    async getPathDetail(pathId) {
        return this.learningPathsService.getPathDetail(pathId);
    }
    async getPathSections(pathId, req) {
        return this.learningPathsService.getPathSections(pathId, req.user.userId);
    }
    async getPathProgress(pathId, req) {
        return this.learningPathsService.getPathProgress(pathId, req.user.userId);
    }
    async startPath(pathId, req) {
        return this.learningPathsService.startPath(pathId, req.user.userId);
    }
};
exports.LearningPathsController = LearningPathsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('difficulty')),
    __param(1, (0, common_1.Query)('sort')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LearningPathsController.prototype, "getAllPaths", null);
__decorate([
    (0, common_1.Get)(':pathId'),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], LearningPathsController.prototype, "getPathDetail", null);
__decorate([
    (0, common_1.Get)(':pathId/sections'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LearningPathsController.prototype, "getPathSections", null);
__decorate([
    (0, common_1.Get)(':pathId/progress'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LearningPathsController.prototype, "getPathProgress", null);
__decorate([
    (0, common_1.Post)(':pathId/start'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], LearningPathsController.prototype, "startPath", null);
exports.LearningPathsController = LearningPathsController = __decorate([
    (0, common_1.Controller)('learning-paths'),
    __metadata("design:paramtypes", [learning_paths_service_1.LearningPathsService])
], LearningPathsController);
//# sourceMappingURL=learning-paths.controller.js.map