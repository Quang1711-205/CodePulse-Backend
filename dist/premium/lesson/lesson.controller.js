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
var LessonController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonController = void 0;
const common_1 = require("@nestjs/common");
const lesson_service_1 = require("./lesson.service");
const lesson_dto_1 = require("./dto/lesson.dto");
let LessonController = LessonController_1 = class LessonController {
    constructor(lessonService) {
        this.lessonService = lessonService;
        this.logger = new common_1.Logger(LessonController_1.name);
    }
    getDashboard(courseId, userId) {
        return this.lessonService.getDashboard(courseId, userId);
    }
    getLessonsBySection(sectionId, userId) {
        return this.lessonService.getLessonsBySection(sectionId, userId);
    }
    getExerciseHistory(exerciseId, userId) {
        return this.lessonService.getExerciseHistory(exerciseId, userId);
    }
    runCode(dto, auth) {
        const token = auth?.startsWith('Bearer ') ? auth.slice(7) : auth;
        return this.lessonService.runCode(dto, token);
    }
    submitExercise(dto, auth) {
        const token = auth?.startsWith('Bearer ') ? auth.slice(7) : auth;
        this.logger.log(`[submit] userId=${dto.user_id} exerciseId=${dto.exercise_id}`);
        return this.lessonService.submitExercise(dto, token);
    }
    markExerciseCompleted(dto) {
        this.logger.log(`[mark-completed] userId=${dto.user_id} exerciseId=${dto.exercise_id} pass=${dto.pass_percentage}%`);
        return this.lessonService.markExerciseCompleted(dto);
    }
    getLessonDetail(lessonId, userId) {
        return this.lessonService.getLessonDetail(lessonId, userId);
    }
    markViewed(lessonId, dto) {
        return this.lessonService.markTheoryViewed(lessonId, dto);
    }
    completeLesson(lessonId, dto) {
        this.logger.log(`[complete] lessonId=${lessonId} userId=${dto.user_id}`);
        return this.lessonService.completeLesson(lessonId, dto);
    }
};
exports.LessonController = LessonController;
__decorate([
    (0, common_1.Get)('dashboard/:courseId'),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('by-section/:sectionId'),
    __param(0, (0, common_1.Param)('sectionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "getLessonsBySection", null);
__decorate([
    (0, common_1.Get)('exercise/:exerciseId/history'),
    __param(0, (0, common_1.Param)('exerciseId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "getExerciseHistory", null);
__decorate([
    (0, common_1.Post)('exercise/run'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lesson_dto_1.RunCodeDto, String]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "runCode", null);
__decorate([
    (0, common_1.Post)('exercise/submit'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lesson_dto_1.SubmitExerciseDto, String]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "submitExercise", null);
__decorate([
    (0, common_1.Post)('exercise/mark-completed'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lesson_dto_1.MarkExerciseCompletedDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "markExerciseCompleted", null);
__decorate([
    (0, common_1.Get)(':lessonId'),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "getLessonDetail", null);
__decorate([
    (0, common_1.Post)(':lessonId/viewed'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lesson_dto_1.MarkViewedDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "markViewed", null);
__decorate([
    (0, common_1.Post)(':lessonId/complete'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('lessonId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lesson_dto_1.CompleteLessonDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "completeLesson", null);
exports.LessonController = LessonController = LessonController_1 = __decorate([
    (0, common_1.Controller)('lesson'),
    __metadata("design:paramtypes", [lesson_service_1.LessonService])
], LessonController);
//# sourceMappingURL=lesson.controller.js.map