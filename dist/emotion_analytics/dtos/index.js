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
exports.GetDashboardQueryDto = exports.GetSessionsQueryDto = exports.IngestSnapshotDto = exports.AiResultDto = exports.ProcessKeystrokeDto = exports.KeystrokeDto = exports.StartSessionDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class StartSessionDto {
}
exports.StartSessionDto = StartSessionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User ID', example: 'user-123' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StartSessionDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Exercise ID', example: 'exercise-456' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StartSessionDto.prototype, "exerciseId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Device type', example: 'desktop' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StartSessionDto.prototype, "deviceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Browser name', example: 'Chrome' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StartSessionDto.prototype, "browser", void 0);
class KeystrokeDto {
}
exports.KeystrokeDto = KeystrokeDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unix timestamp', example: 1609459200.123 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], KeystrokeDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Event type', enum: ['keydown', 'keyup'] }),
    (0, class_validator_1.IsEnum)(['keydown', 'keyup']),
    __metadata("design:type", String)
], KeystrokeDto.prototype, "event_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Key code', example: 'KeyA' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], KeystrokeDto.prototype, "key_code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Key type', enum: ['letter', 'digit', 'control', 'arrow', 'other'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['letter', 'digit', 'control', 'arrow', 'other']),
    __metadata("design:type", String)
], KeystrokeDto.prototype, "key_type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Dwell time (ms)', example: 120 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], KeystrokeDto.prototype, "dwell_time", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Flight time (ms)', example: 250 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], KeystrokeDto.prototype, "flight_time", void 0);
class ProcessKeystrokeDto {
}
exports.ProcessKeystrokeDto = ProcessKeystrokeDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Session ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProcessKeystrokeDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Keystroke data', type: KeystrokeDto }),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", KeystrokeDto)
], ProcessKeystrokeDto.prototype, "keystroke", void 0);
class AiResultDto {
}
exports.AiResultDto = AiResultDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['negative', 'neutral', 'positive'] }),
    __metadata("design:type", String)
], AiResultDto.prototype, "emotion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AiResultDto.prototype, "emotion_vi", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AiResultDto.prototype, "emoji", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AiResultDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 0, maximum: 1 }),
    __metadata("design:type", Number)
], AiResultDto.prototype, "confidence", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 0, maximum: 1 }),
    __metadata("design:type", Number)
], AiResultDto.prototype, "stability", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['low', 'medium', 'high'] }),
    __metadata("design:type", String)
], AiResultDto.prototype, "strength", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], AiResultDto.prototype, "is_reliable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: 'object',
        properties: {
            negative: { type: 'number' },
            neutral: { type: 'number' },
            positive: { type: 'number' },
        },
    }),
    __metadata("design:type", Object)
], AiResultDto.prototype, "probabilities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AiResultDto.prototype, "suggestion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AiResultDto.prototype, "timestamp", void 0);
class IngestSnapshotDto {
}
exports.IngestSnapshotDto = IngestSnapshotDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Session ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IngestSnapshotDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'AI prediction result', type: AiResultDto }),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", AiResultDto)
], IngestSnapshotDto.prototype, "aiResult", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Buffer size', example: 15 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], IngestSnapshotDto.prototype, "bufferSize", void 0);
class GetSessionsQueryDto {
}
exports.GetSessionsQueryDto = GetSessionsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Limit', example: 20, default: 20 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GetSessionsQueryDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Offset', example: 0, default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetSessionsQueryDto.prototype, "offset", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Status filter', enum: ['active', 'completed', 'abandoned', 'error'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['active', 'completed', 'abandoned', 'error']),
    __metadata("design:type", String)
], GetSessionsQueryDto.prototype, "status", void 0);
class GetDashboardQueryDto {
}
exports.GetDashboardQueryDto = GetDashboardQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Time range', enum: ['week', 'month', 'all'], default: 'week' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['week', 'month', 'all']),
    __metadata("design:type", String)
], GetDashboardQueryDto.prototype, "timeRange", void 0);
//# sourceMappingURL=index.js.map