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
exports.PremiumUserXpLog = void 0;
const typeorm_1 = require("typeorm");
let PremiumUserXpLog = class PremiumUserXpLog {
};
exports.PremiumUserXpLog = PremiumUserXpLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumUserXpLog.prototype, "xp_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserXpLog.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserXpLog.prototype, "xp_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['lesson', 'exercise', 'assessment', 'streak_bonus', 'challenge', 'daily_goal'],
    }),
    __metadata("design:type", String)
], PremiumUserXpLog.prototype, "source", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserXpLog.prototype, "ref_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserXpLog.prototype, "earned_at", void 0);
exports.PremiumUserXpLog = PremiumUserXpLog = __decorate([
    (0, typeorm_1.Entity)('user_xp_log'),
    (0, typeorm_1.Index)('idx_user_date', ['user_id', 'earned_at'])
], PremiumUserXpLog);
//# sourceMappingURL=premium-user-xp-log.entity.js.map