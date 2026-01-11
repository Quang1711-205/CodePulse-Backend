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
exports.ExercisesController = void 0;
const common_1 = require("@nestjs/common");
const exercises_service_1 = require("./exercises.service");
const mark_completed_dto_1 = require("./dto/mark-completed.dto");
const exceptions_1 = require("@nestjs/common/exceptions");
const get_hint_dto_1 = require("./dto/get-hint.dto");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
let ExercisesController = class ExercisesController {
    constructor(exercisesService) {
        this.exercisesService = exercisesService;
    }
    async getExerciseDetail(exerciseId, req) {
        const userId = req.user?.id || req.user?.user_id || req.user?.userId;
        return this.exercisesService.getExerciseDetail(exerciseId, userId);
    }
    async markExerciseCompleted(completedDto, req) {
        const userId = req.user?.id || req.user?.user_id || req.user?.userId;
        if (!userId) {
            throw new exceptions_1.UnauthorizedException('User ID not found in token');
        }
        return this.exercisesService.markExerciseCompleted(userId, completedDto);
    }
    async getSubmissionHistory(exerciseId, req) {
        const userId = req.user?.id || req.user?.user_id || req.user?.userId;
        return this.exercisesService.getSubmissionHistory(userId, exerciseId);
    }
    async getAIHint(exerciseId, hintDto, req) {
        const userId = req.user?.id || req.user?.user_id || req.user?.userId;
        return this.exercisesService.generateHintForExercise(exerciseId, userId, hintDto);
    }
};
exports.ExercisesController = ExercisesController;
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], ExercisesController.prototype, "getExerciseDetail", null);
__decorate([
    (0, common_1.Post)('mark-completed'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mark_completed_dto_1.MarkExerciseCompletedDto, Object]),
    __metadata("design:returntype", Promise)
], ExercisesController.prototype, "markExerciseCompleted", null);
__decorate([
    (0, common_1.Get)(':id/submissions'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], ExercisesController.prototype, "getSubmissionHistory", null);
__decorate([
    (0, common_1.Post)(':id/hint'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, get_hint_dto_1.GetHintDto, Object]),
    __metadata("design:returntype", Promise)
], ExercisesController.prototype, "getAIHint", null);
exports.ExercisesController = ExercisesController = __decorate([
    (0, common_1.Controller)('exercises'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [exercises_service_1.ExercisesService])
], ExercisesController);
//# sourceMappingURL=exercises.controller.js.map