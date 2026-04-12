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
exports.SystemHealthMetricsDto = exports.HighRiskUserDto = exports.InterventionEffectivenessResponseDto = exports.MentalHealthDashboardResponseDto = exports.InterventionItemDto = exports.InterventionContentDto = exports.AlertItemDto = exports.AlertRecommendationDto = exports.RiskProfileResponseDto = exports.ActivityMetricsDto = exports.PatternFlagsDto = exports.TrendDto = exports.RiskComponentDto = exports.SubmitInterventionFeedbackDto = exports.GetInterventionsQueryDto = exports.GetAlertsQueryDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
class GetAlertsQueryDto {
}
exports.GetAlertsQueryDto = GetAlertsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['active', 'acknowledged', 'resolved', 'dismissed'],
        description: 'Filter by status',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['active', 'acknowledged', 'resolved', 'dismissed']),
    __metadata("design:type", String)
], GetAlertsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Number of results',
        minimum: 1,
        maximum: 100,
        default: 20,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GetAlertsQueryDto.prototype, "limit", void 0);
class GetInterventionsQueryDto {
}
exports.GetInterventionsQueryDto = GetInterventionsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Number of results',
        minimum: 1,
        maximum: 100,
        default: 20,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GetInterventionsQueryDto.prototype, "limit", void 0);
class SubmitInterventionFeedbackDto {
}
exports.SubmitInterventionFeedbackDto = SubmitInterventionFeedbackDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Effectiveness rating',
        minimum: 1,
        maximum: 5,
        example: 4,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], SubmitInterventionFeedbackDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'User feedback text',
        example: 'The breathing exercise really helped!',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitInterventionFeedbackDto.prototype, "feedback", void 0);
class RiskComponentDto {
}
exports.RiskComponentDto = RiskComponentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Stress risk score (0-100)' }),
    __metadata("design:type", Number)
], RiskComponentDto.prototype, "stress", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Burnout risk score (0-100)' }),
    __metadata("design:type", Number)
], RiskComponentDto.prototype, "burnout", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Engagement risk score (0-100)' }),
    __metadata("design:type", Number)
], RiskComponentDto.prototype, "engagement", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emotional stability risk score (0-100)' }),
    __metadata("design:type", Number)
], RiskComponentDto.prototype, "stability", void 0);
class TrendDto {
}
exports.TrendDto = TrendDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Mental health trend (7 days)' }),
    __metadata("design:type", Number)
], TrendDto.prototype, "mentalHealth7d", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Mental health trend (30 days)' }),
    __metadata("design:type", Number)
], TrendDto.prototype, "mentalHealth30d", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Focus trend (7 days)' }),
    __metadata("design:type", Number)
], TrendDto.prototype, "focus7d", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Stress trend (7 days)' }),
    __metadata("design:type", Number)
], TrendDto.prototype, "stress7d", void 0);
class PatternFlagsDto {
}
exports.PatternFlagsDto = PatternFlagsDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], PatternFlagsDto.prototype, "consistentStruggle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], PatternFlagsDto.prototype, "decliningPattern", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], PatternFlagsDto.prototype, "irregularSchedule", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], PatternFlagsDto.prototype, "excessiveStudy", void 0);
class ActivityMetricsDto {
}
exports.ActivityMetricsDto = ActivityMetricsDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ActivityMetricsDto.prototype, "sessionsLast7d", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ActivityMetricsDto.prototype, "sessionsLast30d", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ActivityMetricsDto.prototype, "avgSessionMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ActivityMetricsDto.prototype, "abandonedRate", void 0);
class RiskProfileResponseDto {
}
exports.RiskProfileResponseDto = RiskProfileResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['low', 'moderate', 'high', 'severe'] }),
    __metadata("design:type", String)
], RiskProfileResponseDto.prototype, "overallRiskLevel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Composite risk score (0-100)' }),
    __metadata("design:type", Number)
], RiskProfileResponseDto.prototype, "riskScore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: RiskComponentDto }),
    __metadata("design:type", RiskComponentDto)
], RiskProfileResponseDto.prototype, "components", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: TrendDto }),
    __metadata("design:type", TrendDto)
], RiskProfileResponseDto.prototype, "trends", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: PatternFlagsDto }),
    __metadata("design:type", PatternFlagsDto)
], RiskProfileResponseDto.prototype, "flags", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: ActivityMetricsDto }),
    __metadata("design:type", ActivityMetricsDto)
], RiskProfileResponseDto.prototype, "activity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], RiskProfileResponseDto.prototype, "recommendations", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], RiskProfileResponseDto.prototype, "interventionNeeded", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], RiskProfileResponseDto.prototype, "lastCalculated", void 0);
class AlertRecommendationDto {
}
exports.AlertRecommendationDto = AlertRecommendationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['high', 'medium', 'low'] }),
    __metadata("design:type", String)
], AlertRecommendationDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertRecommendationDto.prototype, "action", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertRecommendationDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [Object] }),
    __metadata("design:type", Array)
], AlertRecommendationDto.prototype, "resources", void 0);
class AlertItemDto {
}
exports.AlertItemDto = AlertItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], AlertItemDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['info', 'warning', 'critical', 'emergency'] }),
    __metadata("design:type", String)
], AlertItemDto.prototype, "severity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['active', 'acknowledged', 'resolved', 'dismissed'] }),
    __metadata("design:type", String)
], AlertItemDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertItemDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AlertRecommendationDto] }),
    __metadata("design:type", Array)
], AlertItemDto.prototype, "recommendations", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AlertItemDto.prototype, "riskScore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], AlertItemDto.prototype, "detectedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], AlertItemDto.prototype, "acknowledgedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], AlertItemDto.prototype, "resolvedAt", void 0);
class InterventionContentDto {
}
exports.InterventionContentDto = InterventionContentDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], InterventionContentDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], InterventionContentDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [String] }),
    __metadata("design:type", Array)
], InterventionContentDto.prototype, "actions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [Object] }),
    __metadata("design:type", Array)
], InterventionContentDto.prototype, "resources", void 0);
class InterventionItemDto {
}
exports.InterventionItemDto = InterventionItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "alertId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['sent', 'viewed', 'engaged', 'completed', 'ignored'] }),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: InterventionContentDto }),
    __metadata("design:type", InterventionContentDto)
], InterventionItemDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], InterventionItemDto.prototype, "deliveryChannel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], InterventionItemDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], InterventionItemDto.prototype, "viewedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], InterventionItemDto.prototype, "engagedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], InterventionItemDto.prototype, "completedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ minimum: 1, maximum: 5 }),
    __metadata("design:type", Number)
], InterventionItemDto.prototype, "effectivenessRating", void 0);
class MentalHealthDashboardResponseDto {
}
exports.MentalHealthDashboardResponseDto = MentalHealthDashboardResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: RiskProfileResponseDto, nullable: true }),
    __metadata("design:type", RiskProfileResponseDto)
], MentalHealthDashboardResponseDto.prototype, "riskProfile", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: Object,
        properties: {
            count: { type: 'number' },
            critical: { type: 'number' },
            warning: { type: 'number' },
            alerts: { type: 'array', items: { $ref: '#/components/schemas/AlertItemDto' } },
        },
    }),
    __metadata("design:type", Object)
], MentalHealthDashboardResponseDto.prototype, "activeAlerts", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [InterventionItemDto] }),
    __metadata("design:type", Array)
], MentalHealthDashboardResponseDto.prototype, "recentInterventions", void 0);
class InterventionEffectivenessResponseDto {
}
exports.InterventionEffectivenessResponseDto = InterventionEffectivenessResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], InterventionEffectivenessResponseDto.prototype, "totalSent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Percentage of interventions viewed' }),
    __metadata("design:type", Number)
], InterventionEffectivenessResponseDto.prototype, "viewedRate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Percentage of interventions engaged with' }),
    __metadata("design:type", Number)
], InterventionEffectivenessResponseDto.prototype, "engagedRate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Percentage of interventions completed' }),
    __metadata("design:type", Number)
], InterventionEffectivenessResponseDto.prototype, "completedRate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Average rating (1-5)' }),
    __metadata("design:type", Number)
], InterventionEffectivenessResponseDto.prototype, "avgRating", void 0);
class HighRiskUserDto {
}
exports.HighRiskUserDto = HighRiskUserDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HighRiskUserDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['high', 'severe'] }),
    __metadata("design:type", String)
], HighRiskUserDto.prototype, "riskLevel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HighRiskUserDto.prototype, "riskScore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HighRiskUserDto.prototype, "unresolvedAlertsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], HighRiskUserDto.prototype, "interventionNeeded", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], HighRiskUserDto.prototype, "lastAlertAt", void 0);
class SystemHealthMetricsDto {
}
exports.SystemHealthMetricsDto = SystemHealthMetricsDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SystemHealthMetricsDto.prototype, "totalUsers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SystemHealthMetricsDto.prototype, "highRiskUsers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SystemHealthMetricsDto.prototype, "activeAlertsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SystemHealthMetricsDto.prototype, "interventionsSent24h", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SystemHealthMetricsDto.prototype, "avgInterventionEngagement", void 0);
//# sourceMappingURL=Mental-health.dto.js.map