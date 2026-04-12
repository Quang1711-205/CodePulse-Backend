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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitExerciseDto = exports.RunCodeDto = exports.MarkExerciseCompletedDto = exports.CompleteLessonDto = exports.MarkViewedDto = exports.GetLessonQueryDto = void 0;
const class_validator_1 = require("class-validator");
class GetLessonQueryDto {
}
exports.GetLessonQueryDto = GetLessonQueryDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], GetLessonQueryDto.prototype, "userId", void 0);
class MarkViewedDto {
}
exports.MarkViewedDto = MarkViewedDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkViewedDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], MarkViewedDto.prototype, "time_spent_min", void 0);
class CompleteLessonDto {
}
exports.CompleteLessonDto = CompleteLessonDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CompleteLessonDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CompleteLessonDto.prototype, "time_spent_min", void 0);
class MarkExerciseCompletedDto {
}
exports.MarkExerciseCompletedDto = MarkExerciseCompletedDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "exercise_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MarkExerciseCompletedDto.prototype, "submitted_code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MarkExerciseCompletedDto.prototype, "language", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "pass_percentage", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "test_cases_passed", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "total_test_cases", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "execution_time_ms", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "memory_used_mb", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], MarkExerciseCompletedDto.prototype, "ai_feedback", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], MarkExerciseCompletedDto.prototype, "time_spent_min", void 0);
class RunCodeDto {
}
exports.RunCodeDto = RunCodeDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RunCodeDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RunCodeDto.prototype, "exercise_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RunCodeDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RunCodeDto.prototype, "language", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RunCodeDto.prototype, "input", void 0);
class SubmitExerciseDto {
}
exports.SubmitExerciseDto = SubmitExerciseDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], SubmitExerciseDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], SubmitExerciseDto.prototype, "exercise_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitExerciseDto.prototype, "submitted_code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitExerciseDto.prototype, "language", void 0);
//# sourceMappingURL=lesson.dto.js.map