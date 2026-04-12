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
exports.MentalHealthRiskProfile = exports.RiskLevel = exports.decimalTransformer = void 0;
const typeorm_1 = require("typeorm");
exports.decimalTransformer = {
    to: (value) => value,
    from: (value) => (value === null ? null : Number(value)),
};
var RiskLevel;
(function (RiskLevel) {
    RiskLevel["LOW"] = "low";
    RiskLevel["MODERATE"] = "moderate";
    RiskLevel["HIGH"] = "high";
    RiskLevel["SEVERE"] = "severe";
})(RiskLevel || (exports.RiskLevel = RiskLevel = {}));
let MentalHealthRiskProfile = class MentalHealthRiskProfile {
};
exports.MentalHealthRiskProfile = MentalHealthRiskProfile;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], MentalHealthRiskProfile.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36, unique: true }),
    __metadata("design:type", String)
], MentalHealthRiskProfile.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'overall_risk_level',
        type: 'enum',
        enum: RiskLevel,
        default: RiskLevel.LOW,
    }),
    __metadata("design:type", String)
], MentalHealthRiskProfile.prototype, "overallRiskLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'risk_score',
        type: 'decimal',
        precision: 5,
        scale: 2,
        comment: '0-100, composite risk score',
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "riskScore", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'stress_risk',
        type: 'decimal',
        precision: 5,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "stressRisk", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'burnout_risk',
        type: 'decimal',
        precision: 5,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "burnoutRisk", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'engagement_risk',
        type: 'decimal',
        precision: 5,
        scale: 2,
        comment: 'Risk from low engagement',
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "engagementRisk", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'stability_risk',
        type: 'decimal',
        precision: 5,
        scale: 2,
        comment: 'Risk from emotional instability',
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "stabilityRisk", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'mental_health_trend_7d',
        type: 'decimal',
        precision: 5,
        scale: 2,
        comment: 'Change in mental health score over 7 days',
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "mentalHealthTrend7d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'mental_health_trend_30d',
        type: 'decimal',
        precision: 5,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "mentalHealthTrend30d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'focus_trend_7d',
        type: 'decimal',
        precision: 5,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "focusTrend7d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'stress_trend_7d',
        type: 'decimal',
        precision: 5,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "stressTrend7d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'sessions_last_7d',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "sessionsLast7d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'sessions_last_30d',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "sessionsLast30d", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_session_duration_minutes',
        type: 'decimal',
        precision: 6,
        scale: 2,
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "avgSessionDurationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'abandoned_sessions_rate',
        type: 'decimal',
        precision: 5,
        scale: 4,
        comment: 'Tỷ lệ bỏ dở',
        transformer: exports.decimalTransformer,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "abandonedSessionsRate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'has_consistent_struggle',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], MentalHealthRiskProfile.prototype, "hasConsistentStruggle", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'has_declining_pattern',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], MentalHealthRiskProfile.prototype, "hasDecliningPattern", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'has_irregular_schedule',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], MentalHealthRiskProfile.prototype, "hasIrregularSchedule", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'has_excessive_study',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], MentalHealthRiskProfile.prototype, "hasExcessiveStudy", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'days_since_last_positive_session',
        type: 'int',
        unsigned: true,
        nullable: true,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "daysSinceLastPositiveSession", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'consecutive_negative_sessions',
        type: 'int',
        unsigned: true,
        default: 0,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "consecutiveNegativeSessions", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'total_critical_alerts',
        type: 'int',
        unsigned: true,
        default: 0,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "totalCriticalAlerts", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'unresolved_alerts_count',
        type: 'int',
        unsigned: true,
        default: 0,
    }),
    __metadata("design:type", Number)
], MentalHealthRiskProfile.prototype, "unresolvedAlertsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'last_alert_at',
        type: 'timestamp',
        nullable: true,
    }),
    __metadata("design:type", Date)
], MentalHealthRiskProfile.prototype, "lastAlertAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'active_recommendations',
        type: 'json',
        nullable: true,
        comment: 'Current active recommendations',
    }),
    __metadata("design:type", Array)
], MentalHealthRiskProfile.prototype, "activeRecommendations", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'intervention_needed',
        type: 'boolean',
        default: false,
        comment: 'Cần can thiệp khẩn cấp',
    }),
    __metadata("design:type", Boolean)
], MentalHealthRiskProfile.prototype, "interventionNeeded", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'last_calculated_at',
        type: 'timestamp',
    }),
    __metadata("design:type", Date)
], MentalHealthRiskProfile.prototype, "lastCalculatedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], MentalHealthRiskProfile.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], MentalHealthRiskProfile.prototype, "updatedAt", void 0);
exports.MentalHealthRiskProfile = MentalHealthRiskProfile = __decorate([
    (0, typeorm_1.Entity)('mental_health_risk_profiles'),
    (0, typeorm_1.Index)(['userId'], { unique: true })
], MentalHealthRiskProfile);
//# sourceMappingURL=Mental-health-risk-profile.entity.js.map