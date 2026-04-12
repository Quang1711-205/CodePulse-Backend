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
exports.RunCodeDto = exports.SubmitExerciseDto = exports.FilterExercisesDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class FilterExercisesDto {
    constructor() {
        this.page = 1;
        this.limit = 20;
        this.sort_by = 'display_order';
        this.sort_dir = 'ASC';
    }
}
exports.FilterExercisesDto = FilterExercisesDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by difficulty', enum: ['easy', 'medium', 'hard'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['easy', 'medium', 'hard']),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "difficulty", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by course_id' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], FilterExercisesDto.prototype, "course_id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by topic_tag (e.g. oop, ds_algo, collection)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "topic_tag", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by user completion status',
        enum: ['not_started', 'in_progress', 'completed'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['not_started', 'in_progress', 'completed']),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by exercise_type', enum: ['free_practice', 'challenge'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['free_practice', 'challenge']),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "exercise_type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Search keyword (title match)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "keyword", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Page number (1-based)', default: 1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], FilterExercisesDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Items per page', default: 20 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], FilterExercisesDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort field',
        enum: ['display_order', 'difficulty', 'xp_reward', 'created_at'],
        default: 'display_order',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['display_order', 'difficulty', 'xp_reward', 'created_at']),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "sort_by", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Sort direction', enum: ['ASC', 'DESC'], default: 'ASC' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['ASC', 'DESC']),
    (0, class_transformer_1.Transform)(({ value }) => value?.toUpperCase()),
    __metadata("design:type", String)
], FilterExercisesDto.prototype, "sort_dir", void 0);
class SubmitExerciseDto {
}
exports.SubmitExerciseDto = SubmitExerciseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Target exercise ID' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], SubmitExerciseDto.prototype, "exercise_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Source code submitted by user' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitExerciseDto.prototype, "submitted_code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Programming language',
        enum: ['java', 'python', 'cpp', 'javascript'],
        default: 'java',
    }),
    (0, class_validator_1.IsIn)(['java', 'python', 'cpp', 'javascript']),
    __metadata("design:type", String)
], SubmitExerciseDto.prototype, "language", void 0);
class RunCodeDto {
}
exports.RunCodeDto = RunCodeDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], RunCodeDto.prototype, "exercise_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RunCodeDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['java', 'python', 'cpp', 'javascript'], default: 'java' }),
    (0, class_validator_1.IsIn)(['java', 'python', 'cpp', 'javascript']),
    __metadata("design:type", String)
], RunCodeDto.prototype, "language", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Custom stdin' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RunCodeDto.prototype, "input", void 0);
//# sourceMappingURL=free-practice.dto.js.map