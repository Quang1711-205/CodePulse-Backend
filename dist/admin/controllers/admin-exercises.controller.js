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
exports.AdminExercisesController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
const admin_guard_1 = require("../guards/admin.guard");
const admin_exercises_service_1 = require("../services/admin-exercises.service");
let AdminExercisesController = class AdminExercisesController {
    constructor(exercisesService) {
        this.exercisesService = exercisesService;
    }
    async getAllExercises(page = 1, limit = 20, difficulty, lessonId) {
        return this.exercisesService.getAllExercises(page, limit, difficulty, lessonId);
    }
    async getExerciseDetail(id) {
        return this.exercisesService.getExerciseDetail(id);
    }
    async getExerciseStatistics(id) {
        return this.exercisesService.getExerciseStatistics(id);
    }
    async getExerciseSubmissions(id, page = 1, limit = 20) {
        return this.exercisesService.getExerciseSubmissions(id, page, limit);
    }
    async createExercise(exerciseData) {
        return this.exercisesService.createExercise(exerciseData);
    }
    async updateExercise(id, exerciseData) {
        return this.exercisesService.updateExercise(id, exerciseData);
    }
    async updateExerciseStatus(id, isActive) {
        return this.exercisesService.updateExerciseStatus(id, isActive);
    }
    async deleteExercise(id) {
        return this.exercisesService.deleteExercise(id);
    }
    async getUserSubmittedExercises(userId, page = '1', limit = '50') {
        return this.exercisesService.getUserSubmittedExercises(userId, +page, +limit);
    }
    async getUserExerciseSubmissions(userId, exerciseId, page = '1', limit = '20') {
        return this.exercisesService.getUserExerciseSubmissions(userId, exerciseId, +page, +limit);
    }
    async getSubmissionDetail(submissionId) {
        return this.exercisesService.getSubmissionDetail(submissionId);
    }
};
exports.AdminExercisesController = AdminExercisesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('difficulty')),
    __param(3, (0, common_1.Query)('lessonId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getAllExercises", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getExerciseDetail", null);
__decorate([
    (0, common_1.Get)(':id/statistics'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getExerciseStatistics", null);
__decorate([
    (0, common_1.Get)(':id/submissions'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getExerciseSubmissions", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "createExercise", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "updateExercise", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('isActive')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Boolean]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "updateExerciseStatus", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "deleteExercise", null);
__decorate([
    (0, common_1.Get)('users/:userId/submissions'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String, String]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getUserSubmittedExercises", null);
__decorate([
    (0, common_1.Get)('users/:userId/exercises/:exerciseId/submissions'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('exerciseId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getUserExerciseSubmissions", null);
__decorate([
    (0, common_1.Get)('submissions/:submissionId'),
    __param(0, (0, common_1.Param)('submissionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExercisesController.prototype, "getSubmissionDetail", null);
exports.AdminExercisesController = AdminExercisesController = __decorate([
    (0, common_1.Controller)('/admin/exercises'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_exercises_service_1.AdminExercisesService])
], AdminExercisesController);
//# sourceMappingURL=admin-exercises.controller.js.map