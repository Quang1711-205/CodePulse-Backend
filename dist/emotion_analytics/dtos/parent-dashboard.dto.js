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
exports.ParentSuggestionResponseDto = exports.ParentSuggestionActionDto = exports.ParentAlertResponseDto = exports.ParentTrendsResponseDto = exports.DailyStatusDto = exports.ParentOverviewResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class ParentOverviewResponseDto {
}
exports.ParentOverviewResponseDto = ParentOverviewResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: ['STABLE', 'NEEDS_ATTENTION', 'NEEDS_REST'],
        example: 'STABLE',
        description: 'Trạng thái tổng quát'
    }),
    __metadata("design:type", String)
], ParentOverviewResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: ['😊', '😐', '⚠️'],
        example: '😊',
    }),
    __metadata("design:type", String)
], ParentOverviewResponseDto.prototype, "statusIcon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Tình trạng học tập tuần này ổn định. Con đang tập trung tốt.',
        description: 'Mô tả dễ hiểu cho phụ huynh'
    }),
    __metadata("design:type", String)
], ParentOverviewResponseDto.prototype, "summary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], ParentOverviewResponseDto.prototype, "lastUpdated", void 0);
class DailyStatusDto {
}
exports.DailyStatusDto = DailyStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], DailyStatusDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['good', 'okay', 'needs_attention'] }),
    __metadata("design:type", String)
], DailyStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['😊', '😐', '😟'] }),
    __metadata("design:type", String)
], DailyStatusDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], DailyStatusDto.prototype, "note", void 0);
class ParentTrendsResponseDto {
}
exports.ParentTrendsResponseDto = ParentTrendsResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['week', 'month'] }),
    __metadata("design:type", String)
], ParentTrendsResponseDto.prototype, "period", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], ParentTrendsResponseDto.prototype, "periodStart", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], ParentTrendsResponseDto.prototype, "periodEnd", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [DailyStatusDto] }),
    __metadata("design:type", Array)
], ParentTrendsResponseDto.prototype, "dailyData", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: {
            stress: 'LOW',
            focus: 'STABLE',
            resilience: 'GOOD'
        }
    }),
    __metadata("design:type", Object)
], ParentTrendsResponseDto.prototype, "indicators", void 0);
class ParentAlertResponseDto {
}
exports.ParentAlertResponseDto = ParentAlertResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['YELLOW', 'ORANGE', 'RED'] }),
    __metadata("design:type", String)
], ParentAlertResponseDto.prototype, "level", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['⚡', '⚠️', '🚨'] }),
    __metadata("design:type", String)
], ParentAlertResponseDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Con có dấu hiệu căng thẳng nhẹ trong học tập gần đây'
    }),
    __metadata("design:type", String)
], ParentAlertResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Kéo dài 5 buổi học gần đây'
    }),
    __metadata("design:type", String)
], ParentAlertResponseDto.prototype, "pattern", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Hỏi con xem phần nào đang khó'
    }),
    __metadata("design:type", String)
], ParentAlertResponseDto.prototype, "suggestion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], ParentAlertResponseDto.prototype, "detectedAt", void 0);
class ParentSuggestionActionDto {
}
exports.ParentSuggestionActionDto = ParentSuggestionActionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Hôm nay con học có vui không?' }),
    __metadata("design:type", String)
], ParentSuggestionActionDto.prototype, "text", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], ParentSuggestionActionDto.prototype, "example", void 0);
class ParentSuggestionResponseDto {
}
exports.ParentSuggestionResponseDto = ParentSuggestionResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['TALK', 'REST', 'PRAISE', 'SUPPORT'] }),
    __metadata("design:type", String)
], ParentSuggestionResponseDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['💬', '⏸️', '🎉', '🤝'] }),
    __metadata("design:type", String)
], ParentSuggestionResponseDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Trò chuyện với con' }),
    __metadata("design:type", String)
], ParentSuggestionResponseDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [ParentSuggestionActionDto] }),
    __metadata("design:type", Array)
], ParentSuggestionResponseDto.prototype, "actions", void 0);
//# sourceMappingURL=parent-dashboard.dto.js.map