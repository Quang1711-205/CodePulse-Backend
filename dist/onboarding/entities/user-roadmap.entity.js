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
exports.UserRoadmap = void 0;
const typeorm_1 = require("typeorm");
const course_entity_1 = require("../../course_premium/entities/course.entity");
const course_section_entity_1 = require("../../course_premium/entities/course-section.entity");
let UserRoadmap = class UserRoadmap {
};
exports.UserRoadmap = UserRoadmap;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "roadmap_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['focus', 'normal', 'skip'],
        default: 'normal',
    }),
    __metadata("design:type", String)
], UserRoadmap.prototype, "initial_status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['focus', 'normal', 'skip', 'weak', 'needs_review', 'strong'],
        default: 'normal',
    }),
    __metadata("design:type", String)
], UserRoadmap.prototype, "current_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', default: 0 }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "priority_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "estimated_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "mastery_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "last_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', default: 0 }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "attempt_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Array)
], UserRoadmap.prototype, "score_history", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['quiz_onboarding', 'assessment', 'weekly_challenge', 'manual', 'ai_suggest'],
        nullable: true,
        default: 'quiz_onboarding',
    }),
    __metadata("design:type", String)
], UserRoadmap.prototype, "last_updated_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', default: 0 }),
    __metadata("design:type", Number)
], UserRoadmap.prototype, "is_locked", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserRoadmap.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], UserRoadmap.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], UserRoadmap.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_section_entity_1.CourseSection),
    (0, typeorm_1.JoinColumn)({ name: 'section_id' }),
    __metadata("design:type", course_section_entity_1.CourseSection)
], UserRoadmap.prototype, "section", void 0);
exports.UserRoadmap = UserRoadmap = __decorate([
    (0, typeorm_1.Entity)({ name: 'user_roadmap' })
], UserRoadmap);
//# sourceMappingURL=user-roadmap.entity.js.map