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
exports.PremiumUserCourseProgress = void 0;
const typeorm_1 = require("typeorm");
let PremiumUserCourseProgress = class PremiumUserCourseProgress {
};
exports.PremiumUserCourseProgress = PremiumUserCourseProgress;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "progress_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0.0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "completion_pct", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "total_xp_earned", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "lessons_completed", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "exercises_completed", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "total_time_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "current_section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "current_lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumUserCourseProgress.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumUserCourseProgress.prototype, "is_completed", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserCourseProgress.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserCourseProgress.prototype, "last_accessed", void 0);
exports.PremiumUserCourseProgress = PremiumUserCourseProgress = __decorate([
    (0, typeorm_1.Entity)('user_course_progress'),
    (0, typeorm_1.Index)('uq_user_course', ['user_id', 'course_id'], { unique: true }),
    (0, typeorm_1.Index)('idx_last_accessed', ['user_id', 'last_accessed'])
], PremiumUserCourseProgress);
//# sourceMappingURL=premium-user-course-progress.entity.js.map