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
exports.PremiumUserSectionProgress = void 0;
const typeorm_1 = require("typeorm");
let PremiumUserSectionProgress = class PremiumUserSectionProgress {
};
exports.PremiumUserSectionProgress = PremiumUserSectionProgress;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "sp_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0.0 }),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "completion_pct", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "exercises_done", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "total_exercises", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "best_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumUserSectionProgress.prototype, "is_completed", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserSectionProgress.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumUserSectionProgress.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserSectionProgress.prototype, "last_accessed", void 0);
exports.PremiumUserSectionProgress = PremiumUserSectionProgress = __decorate([
    (0, typeorm_1.Entity)('user_section_progress'),
    (0, typeorm_1.Index)('uq_user_section', ['user_id', 'section_id'], { unique: true })
], PremiumUserSectionProgress);
//# sourceMappingURL=premium-user-section-progress.entity.js.map