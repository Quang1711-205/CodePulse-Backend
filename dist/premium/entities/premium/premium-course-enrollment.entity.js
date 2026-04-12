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
exports.PremiumCourseEnrollment = void 0;
const typeorm_1 = require("typeorm");
let PremiumCourseEnrollment = class PremiumCourseEnrollment {
};
exports.PremiumCourseEnrollment = PremiumCourseEnrollment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumCourseEnrollment.prototype, "enrollment_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumCourseEnrollment.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumCourseEnrollment.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PremiumCourseEnrollment.prototype, "order_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['paid', 'trial', 'admin_grant'],
        default: 'paid',
    }),
    __metadata("design:type", String)
], PremiumCourseEnrollment.prototype, "access_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['active', 'expired', 'suspended'],
        default: 'active',
    }),
    __metadata("design:type", String)
], PremiumCourseEnrollment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumCourseEnrollment.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumCourseEnrollment.prototype, "enrolled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumCourseEnrollment.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumCourseEnrollment.prototype, "is_completed", void 0);
exports.PremiumCourseEnrollment = PremiumCourseEnrollment = __decorate([
    (0, typeorm_1.Entity)('course_enrollments'),
    (0, typeorm_1.Index)('uq_user_course', ['user_id', 'course_id'], { unique: true }),
    (0, typeorm_1.Index)('idx_status', ['status', 'user_id'])
], PremiumCourseEnrollment);
//# sourceMappingURL=premium-course-enrollment.entity.js.map