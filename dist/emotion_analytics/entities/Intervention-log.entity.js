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
exports.InterventionLog = exports.InterventionStatus = exports.InterventionType = void 0;
const typeorm_1 = require("typeorm");
const Mentals_healths_alert_entity_1 = require("./Mentals-healths-alert.entity");
var InterventionType;
(function (InterventionType) {
    InterventionType["BREAK_REMINDER"] = "break_reminder";
    InterventionType["STRESS_RELIEF"] = "stress_relief";
    InterventionType["FOCUS_TECHNIQUE"] = "focus_technique";
    InterventionType["SEEK_HELP"] = "seek_help";
    InterventionType["SCHEDULE_ADJUSTMENT"] = "schedule_adjustment";
    InterventionType["RESOURCE_SUGGESTION"] = "resource_suggestion";
    InterventionType["ENCOURAGEMENT"] = "encouragement";
    InterventionType["PROFESSIONAL_REFERRAL"] = "professional_referral";
})(InterventionType || (exports.InterventionType = InterventionType = {}));
var InterventionStatus;
(function (InterventionStatus) {
    InterventionStatus["SENT"] = "sent";
    InterventionStatus["VIEWED"] = "viewed";
    InterventionStatus["ENGAGED"] = "engaged";
    InterventionStatus["COMPLETED"] = "completed";
    InterventionStatus["IGNORED"] = "ignored";
})(InterventionStatus || (exports.InterventionStatus = InterventionStatus = {}));
let InterventionLog = class InterventionLog {
};
exports.InterventionLog = InterventionLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InterventionLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], InterventionLog.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'alert_id',
        type: 'varchar',
        length: 36,
        nullable: true,
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "alertId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'intervention_type',
        type: 'enum',
        enum: InterventionType,
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "interventionType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: InterventionStatus,
        default: InterventionStatus.SENT,
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 500,
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'json',
        nullable: true,
        comment: 'Suggested actions/resources',
    }),
    __metadata("design:type", Object)
], InterventionLog.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'delivery_channel',
        type: 'varchar',
        length: 50,
        comment: 'in-app, email, push, sms',
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "deliveryChannel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'viewed_at',
        type: 'timestamp',
        nullable: true,
    }),
    __metadata("design:type", Date)
], InterventionLog.prototype, "viewedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'engaged_at',
        type: 'timestamp',
        nullable: true,
        comment: 'User clicked/interacted',
    }),
    __metadata("design:type", Date)
], InterventionLog.prototype, "engagedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'completed_at',
        type: 'timestamp',
        nullable: true,
        comment: 'User completed suggested action',
    }),
    __metadata("design:type", Date)
], InterventionLog.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'effectiveness_rating',
        type: 'tinyint',
        unsigned: true,
        nullable: true,
        comment: '1-5, user feedback',
    }),
    __metadata("design:type", Number)
], InterventionLog.prototype, "effectivenessRating", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'user_feedback',
        type: 'text',
        nullable: true,
    }),
    __metadata("design:type", String)
], InterventionLog.prototype, "userFeedback", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], InterventionLog.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Mentals_healths_alert_entity_1.MentalHealthAlert, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'alert_id' }),
    __metadata("design:type", Mentals_healths_alert_entity_1.MentalHealthAlert)
], InterventionLog.prototype, "alert", void 0);
exports.InterventionLog = InterventionLog = __decorate([
    (0, typeorm_1.Entity)('intervention_logs'),
    (0, typeorm_1.Index)(['userId', 'createdAt']),
    (0, typeorm_1.Index)(['interventionType', 'status'])
], InterventionLog);
//# sourceMappingURL=Intervention-log.entity.js.map