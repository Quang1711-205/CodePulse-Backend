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
exports.CourseEnrollment = void 0;
const typeorm_1 = require("typeorm");
const payment_order_entity_1 = require("./payment-order.entity");
const course_entity_1 = require("../../course_premium/entities/course.entity");
let CourseEnrollment = class CourseEnrollment {
};
exports.CourseEnrollment = CourseEnrollment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], CourseEnrollment.prototype, "enrollment_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], CourseEnrollment.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], CourseEnrollment.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], CourseEnrollment.prototype, "order_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['paid', 'trial', 'admin_grant'],
        default: 'paid',
    }),
    __metadata("design:type", String)
], CourseEnrollment.prototype, "access_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['active', 'expired', 'suspended'],
        default: 'active',
    }),
    __metadata("design:type", String)
], CourseEnrollment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], CourseEnrollment.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], CourseEnrollment.prototype, "enrolled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], CourseEnrollment.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], CourseEnrollment.prototype, "is_completed", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => payment_order_entity_1.PaymentOrder, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'order_id' }),
    __metadata("design:type", payment_order_entity_1.PaymentOrder)
], CourseEnrollment.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], CourseEnrollment.prototype, "course", void 0);
exports.CourseEnrollment = CourseEnrollment = __decorate([
    (0, typeorm_1.Entity)({ name: 'course_enrollments' })
], CourseEnrollment);
//# sourceMappingURL=course-enrollment.entity.js.map