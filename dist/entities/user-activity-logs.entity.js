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
exports.UserActivityLog = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const typeorm_2 = require("typeorm");
let UserActivityLog = class UserActivityLog {
};
exports.UserActivityLog = UserActivityLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserActivityLog.prototype, "log_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserActivityLog.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: [
            'login', 'logout', 'lesson_view', 'exercise_view', 'exercise_submit',
            'quiz_start', 'quiz_complete', 'assessment_start', 'assessment_complete',
            'hint_used', 'comment_posted', 'challenge_started', 'challenge_completed', 'badge_earned'
        ] }),
    __metadata("design:type", String)
], UserActivityLog.prototype, "activity_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], UserActivityLog.prototype, "reference_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50, nullable: true }),
    __metadata("design:type", String)
], UserActivityLog.prototype, "reference_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 45, nullable: true }),
    __metadata("design:type", String)
], UserActivityLog.prototype, "ip_address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], UserActivityLog.prototype, "user_agent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'xp_earned', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserActivityLog.prototype, "xpEarned", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserActivityLog.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.activity_logs, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserActivityLog.prototype, "user", void 0);
exports.UserActivityLog = UserActivityLog = __decorate([
    (0, typeorm_1.Entity)('user_activity_logs'),
    (0, typeorm_1.Index)(['user', 'activity_type', 'created_at']),
    (0, typeorm_1.Index)(['created_at'])
], UserActivityLog);
//# sourceMappingURL=user-activity-logs.entity.js.map