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
exports.EmotionUserTrend = exports.TrendDirection = exports.PeriodType = void 0;
const typeorm_1 = require("typeorm");
var PeriodType;
(function (PeriodType) {
    PeriodType["WEEK"] = "week";
    PeriodType["MONTH"] = "month";
})(PeriodType || (exports.PeriodType = PeriodType = {}));
var TrendDirection;
(function (TrendDirection) {
    TrendDirection["IMPROVING"] = "improving";
    TrendDirection["STABLE"] = "stable";
    TrendDirection["DECLINING"] = "declining";
})(TrendDirection || (exports.TrendDirection = TrendDirection = {}));
let EmotionUserTrend = class EmotionUserTrend {
};
exports.EmotionUserTrend = EmotionUserTrend;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('increment', { type: 'bigint', unsigned: true }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'period_type',
        type: 'enum',
        enum: PeriodType,
    }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "periodType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'period_start', type: 'date' }),
    __metadata("design:type", Date)
], EmotionUserTrend.prototype, "periodStart", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'period_end', type: 'date' }),
    __metadata("design:type", Date)
], EmotionUserTrend.prototype, "periodEnd", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'total_sessions',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionUserTrend.prototype, "totalSessions", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'total_duration_minutes',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionUserTrend.prototype, "totalDurationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_mental_health',
        type: 'decimal',
        precision: 5,
        scale: 2,
    }),
    __metadata("design:type", Number)
], EmotionUserTrend.prototype, "avgMentalHealth", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_focus',
        type: 'decimal',
        precision: 5,
        scale: 2,
    }),
    __metadata("design:type", Number)
], EmotionUserTrend.prototype, "avgFocus", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_stress',
        type: 'decimal',
        precision: 5,
        scale: 2,
    }),
    __metadata("design:type", Number)
], EmotionUserTrend.prototype, "avgStress", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'overall_emotion_distribution',
        type: 'json',
    }),
    __metadata("design:type", Object)
], EmotionUserTrend.prototype, "overallEmotionDistribution", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'best_session_id',
        type: 'varchar',
        length: 36,
        nullable: true,
    }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "bestSessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'worst_session_id',
        type: 'varchar',
        length: 36,
        nullable: true,
    }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "worstSessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'mental_health_trend',
        type: 'enum',
        enum: TrendDirection,
        nullable: true,
    }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "mentalHealthTrend", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'focus_trend',
        type: 'enum',
        enum: TrendDirection,
        nullable: true,
    }),
    __metadata("design:type", String)
], EmotionUserTrend.prototype, "focusTrend", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], EmotionUserTrend.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], EmotionUserTrend.prototype, "updatedAt", void 0);
exports.EmotionUserTrend = EmotionUserTrend = __decorate([
    (0, typeorm_1.Entity)('emotion_user_trends'),
    (0, typeorm_1.Index)(['userId', 'periodType', 'periodStart'], { unique: true }),
    (0, typeorm_1.Index)(['periodStart'])
], EmotionUserTrend);
//# sourceMappingURL=emotion-user-trend.entity.js.map