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
exports.PremiumUserRoadmap = void 0;
const typeorm_1 = require("typeorm");
let PremiumUserRoadmap = class PremiumUserRoadmap {
};
exports.PremiumUserRoadmap = PremiumUserRoadmap;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "roadmap_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['focus', 'normal', 'skip'],
        default: 'normal',
    }),
    __metadata("design:type", String)
], PremiumUserRoadmap.prototype, "initial_status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['focus', 'normal', 'skip', 'weak', 'needs_review', 'strong'],
        default: 'normal',
    }),
    __metadata("design:type", String)
], PremiumUserRoadmap.prototype, "current_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', default: 0 }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "priority_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "estimated_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "mastery_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "last_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', default: 0 }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "attempt_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], PremiumUserRoadmap.prototype, "score_history", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['quiz_onboarding', 'assessment', 'weekly_challenge', 'manual', 'ai_suggest'],
        nullable: true,
        default: 'quiz_onboarding',
    }),
    __metadata("design:type", String)
], PremiumUserRoadmap.prototype, "last_updated_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumUserRoadmap.prototype, "is_locked", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserRoadmap.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserRoadmap.prototype, "updated_at", void 0);
exports.PremiumUserRoadmap = PremiumUserRoadmap = __decorate([
    (0, typeorm_1.Entity)('user_roadmap'),
    (0, typeorm_1.Index)('uq_user_section', ['user_id', 'section_id'], { unique: true }),
    (0, typeorm_1.Index)('idx_user_course', ['user_id', 'course_id']),
    (0, typeorm_1.Index)('idx_status', ['user_id', 'current_status']),
    (0, typeorm_1.Index)('idx_mastery', ['user_id', 'mastery_score'])
], PremiumUserRoadmap);
//# sourceMappingURL=premium-user-roadmap.entity.js.map