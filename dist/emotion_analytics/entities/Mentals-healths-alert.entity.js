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
exports.MentalHealthAlert = exports.AlertStatus = exports.AlertType = exports.AlertSeverity = void 0;
const typeorm_1 = require("typeorm");
const emotion_session_entity_1 = require("./emotion-session.entity");
var AlertSeverity;
(function (AlertSeverity) {
    AlertSeverity["INFO"] = "info";
    AlertSeverity["WARNING"] = "warning";
    AlertSeverity["CRITICAL"] = "critical";
    AlertSeverity["EMERGENCY"] = "emergency";
})(AlertSeverity || (exports.AlertSeverity = AlertSeverity = {}));
var AlertType;
(function (AlertType) {
    AlertType["STRESS_SPIKE"] = "stress_spike";
    AlertType["PROLONGED_NEGATIVE"] = "prolonged_negative";
    AlertType["LOW_FOCUS"] = "low_focus";
    AlertType["EMOTIONAL_INSTABILITY"] = "emotional_instability";
    AlertType["BURNOUT_RISK"] = "burnout_risk";
    AlertType["DECLINING_MENTAL_HEALTH"] = "declining_mental_health";
    AlertType["CONSISTENT_STRUGGLE"] = "consistent_struggle";
    AlertType["AVOIDANCE_PATTERN"] = "avoidance_pattern";
    AlertType["IRREGULAR_SCHEDULE"] = "irregular_schedule";
    AlertType["EXCESSIVE_STUDY"] = "excessive_study";
    AlertType["LOW_ENGAGEMENT"] = "low_engagement";
})(AlertType || (exports.AlertType = AlertType = {}));
var AlertStatus;
(function (AlertStatus) {
    AlertStatus["ACTIVE"] = "active";
    AlertStatus["ACKNOWLEDGED"] = "acknowledged";
    AlertStatus["RESOLVED"] = "resolved";
    AlertStatus["DISMISSED"] = "dismissed";
})(AlertStatus || (exports.AlertStatus = AlertStatus = {}));
let MentalHealthAlert = class MentalHealthAlert {
};
exports.MentalHealthAlert = MentalHealthAlert;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36 }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'session_id',
        type: 'varchar',
        length: 36,
        nullable: true,
        comment: 'NULL nếu là alert từ pattern analysis',
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'alert_type',
        type: 'enum',
        enum: AlertType,
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "alertType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AlertSeverity,
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "severity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AlertStatus,
        default: AlertStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 500,
        comment: 'Mô tả ngắn gọn về cảnh báo',
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'detailed_analysis',
        type: 'text',
        nullable: true,
        comment: 'Phân tích chi tiết',
    }),
    __metadata("design:type", String)
], MentalHealthAlert.prototype, "detailedAnalysis", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'json',
        comment: 'Dữ liệu hỗ trợ (metrics, thresholds, etc)',
    }),
    __metadata("design:type", Object)
], MentalHealthAlert.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'json',
        comment: 'Danh sách khuyến nghị hành động',
    }),
    __metadata("design:type", Array)
], MentalHealthAlert.prototype, "recommendations", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'risk_score',
        type: 'tinyint',
        unsigned: true,
        comment: '0-100, higher = more risk',
    }),
    __metadata("design:type", Number)
], MentalHealthAlert.prototype, "riskScore", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'detected_at',
        type: 'timestamp',
        comment: 'Thời điểm phát hiện',
    }),
    __metadata("design:type", Date)
], MentalHealthAlert.prototype, "detectedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'acknowledged_at',
        type: 'timestamp',
        nullable: true,
    }),
    __metadata("design:type", Date)
], MentalHealthAlert.prototype, "acknowledgedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'resolved_at',
        type: 'timestamp',
        nullable: true,
    }),
    __metadata("design:type", Date)
], MentalHealthAlert.prototype, "resolvedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'notified',
        type: 'boolean',
        default: false,
        comment: 'Đã gửi thông báo cho user chưa',
    }),
    __metadata("design:type", Boolean)
], MentalHealthAlert.prototype, "notified", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'notification_channels',
        type: 'simple-array',
        nullable: true,
        comment: 'email,push,sms',
    }),
    __metadata("design:type", Array)
], MentalHealthAlert.prototype, "notificationChannels", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], MentalHealthAlert.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], MentalHealthAlert.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => emotion_session_entity_1.EmotionSession, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", emotion_session_entity_1.EmotionSession)
], MentalHealthAlert.prototype, "session", void 0);
exports.MentalHealthAlert = MentalHealthAlert = __decorate([
    (0, typeorm_1.Entity)('mentals_healths_alerts'),
    (0, typeorm_1.Index)(['userId', 'createdAt']),
    (0, typeorm_1.Index)(['severity', 'status']),
    (0, typeorm_1.Index)(['alertType', 'status'])
], MentalHealthAlert);
//# sourceMappingURL=Mentals-healths-alert.entity.js.map