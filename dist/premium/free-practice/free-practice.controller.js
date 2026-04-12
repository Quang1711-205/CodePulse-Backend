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
exports.FreePracticeController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const free_practice_service_1 = require("./free-practice.service");
const free_practice_dto_1 = require("./dto/free-practice.dto");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
let FreePracticeController = class FreePracticeController {
    constructor(svc) {
        this.svc = svc;
    }
    listExercises(req, dto) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.listExercises(userId, dto);
    }
    getUserProgress(req, courseId) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.getUserProgress(userId, courseId ? +courseId : undefined);
    }
    getDetail(req, id) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.getExerciseDetail(id, userId);
    }
    getSubmissions(req, id) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.getSubmissionHistory(userId, id);
    }
    runCode(req, dto) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.runCode(userId, dto);
    }
    submitExercise(req, dto) {
        const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
        if (userId === 0) {
            throw new common_2.UnauthorizedException('Không thể xác thực thông tin user');
        }
        return this.svc.submitExercise(userId, dto);
    }
};
exports.FreePracticeController = FreePracticeController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List free-practice exercises with filter + pagination' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated list with user-status overlay' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, free_practice_dto_1.FilterExercisesDto]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "listExercises", null);
__decorate([
    (0, common_1.Get)('progress'),
    (0, swagger_1.ApiOperation)({ summary: 'User progress summary (total, by-topic, recent submissions)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('course_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "getUserProgress", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get exercise detail (description, hints, sample test cases, last code)' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Exercise ID' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "getDetail", null);
__decorate([
    (0, common_1.Get)(':id/submissions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get submission history for an exercise (latest 10)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "getSubmissions", null);
__decorate([
    (0, common_1.Post)('run'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Run code (no grading — returns stdout/stderr)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, free_practice_dto_1.RunCodeDto]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "runCode", null);
__decorate([
    (0, common_1.Post)('submit'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Submit code for grading (all test cases via Judge)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Verdict, test results, XP earned, AI feedback' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, free_practice_dto_1.SubmitExerciseDto]),
    __metadata("design:returntype", void 0)
], FreePracticeController.prototype, "submitExercise", null);
exports.FreePracticeController = FreePracticeController = __decorate([
    (0, swagger_1.ApiTags)('Free Practice'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    (0, common_1.Controller)('free-practice'),
    __metadata("design:paramtypes", [free_practice_service_1.FreePracticeService])
], FreePracticeController);
//# sourceMappingURL=free-practice.controller.js.map