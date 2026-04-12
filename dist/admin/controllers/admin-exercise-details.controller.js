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
exports.AdminExerciseDetailsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
const admin_guard_1 = require("../guards/admin.guard");
const admin_exercise_details_service_1 = require("../services/admin-exercise-details.service");
let AdminExerciseDetailsController = class AdminExerciseDetailsController {
    constructor(exerciseDetailsService) {
        this.exerciseDetailsService = exerciseDetailsService;
    }
    async createTestCase(id, body) {
        return this.exerciseDetailsService.createTestCase(id, body);
    }
    async getTestCases(id) {
        return this.exerciseDetailsService.getTestCases(id);
    }
    async updateTestCase(id, body) {
        return this.exerciseDetailsService.updateTestCase(id, body);
    }
    async deleteTestCase(id) {
        return this.exerciseDetailsService.deleteTestCase(id);
    }
    async batchUpdateTestCases(id, body) {
        return this.exerciseDetailsService.batchUpdateTestCases(id, body.testCases);
    }
    async createMistake(id, body) {
        return this.exerciseDetailsService.createMistake(id, body);
    }
    async getMistakes(id) {
        return this.exerciseDetailsService.getMistakes(id);
    }
    async updateMistake(id, body) {
        return this.exerciseDetailsService.updateMistake(id, body);
    }
    async deleteMistake(id) {
        return this.exerciseDetailsService.deleteMistake(id);
    }
    async createStep(id, body) {
        return this.exerciseDetailsService.createStep(id, body);
    }
    async getSteps(id) {
        return this.exerciseDetailsService.getSteps(id);
    }
    async updateStep(id, body) {
        return this.exerciseDetailsService.updateStep(id, body);
    }
    async deleteStep(id) {
        return this.exerciseDetailsService.deleteStep(id);
    }
    async reorderSteps(id, stepIds) {
        return this.exerciseDetailsService.reorderSteps(id, stepIds);
    }
    async getSolution(id) {
        return this.exerciseDetailsService.getSolution(id);
    }
    async createOrUpdateSolution(id, body) {
        return this.exerciseDetailsService.createOrUpdateSolution(id, body);
    }
    async deleteSolution(id) {
        return this.exerciseDetailsService.deleteSolution(id);
    }
    async getAllExerciseDetails(id) {
        return this.exerciseDetailsService.getAllExerciseDetails(id);
    }
};
exports.AdminExerciseDetailsController = AdminExerciseDetailsController;
__decorate([
    (0, common_1.Post)(':id/test-cases'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "createTestCase", null);
__decorate([
    (0, common_1.Get)(':id/test-cases'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "getTestCases", null);
__decorate([
    (0, common_1.Put)('test-cases/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "updateTestCase", null);
__decorate([
    (0, common_1.Delete)('test-cases/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "deleteTestCase", null);
__decorate([
    (0, common_1.Post)(':id/test-cases/batch'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "batchUpdateTestCases", null);
__decorate([
    (0, common_1.Post)(':id/mistakes'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "createMistake", null);
__decorate([
    (0, common_1.Get)(':id/mistakes'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "getMistakes", null);
__decorate([
    (0, common_1.Put)('mistakes/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "updateMistake", null);
__decorate([
    (0, common_1.Delete)('mistakes/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "deleteMistake", null);
__decorate([
    (0, common_1.Post)(':id/steps'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "createStep", null);
__decorate([
    (0, common_1.Get)(':id/steps'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "getSteps", null);
__decorate([
    (0, common_1.Put)('steps/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "updateStep", null);
__decorate([
    (0, common_1.Delete)('steps/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "deleteStep", null);
__decorate([
    (0, common_1.Put)(':id/steps/reorder'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('stepIds')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Array]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "reorderSteps", null);
__decorate([
    (0, common_1.Get)(':id/solution'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "getSolution", null);
__decorate([
    (0, common_1.Post)(':id/solution'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "createOrUpdateSolution", null);
__decorate([
    (0, common_1.Delete)('solutions/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "deleteSolution", null);
__decorate([
    (0, common_1.Get)(':id/all-details'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminExerciseDetailsController.prototype, "getAllExerciseDetails", null);
exports.AdminExerciseDetailsController = AdminExerciseDetailsController = __decorate([
    (0, common_1.Controller)('/admin/exercises'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_exercise_details_service_1.AdminExerciseDetailsService])
], AdminExerciseDetailsController);
//# sourceMappingURL=admin-exercise-details.controller.js.map