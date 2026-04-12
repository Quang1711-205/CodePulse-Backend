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
exports.RoadmapUpdateLog = void 0;
const typeorm_1 = require("typeorm");
const course_section_entity_1 = require("../../course_premium/entities/course-section.entity");
let RoadmapUpdateLog = class RoadmapUpdateLog {
};
exports.RoadmapUpdateLog = RoadmapUpdateLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], RoadmapUpdateLog.prototype, "log_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RoadmapUpdateLog.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RoadmapUpdateLog.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 20 }),
    __metadata("design:type", String)
], RoadmapUpdateLog.prototype, "old_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 20 }),
    __metadata("design:type", String)
], RoadmapUpdateLog.prototype, "new_status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['assessment', 'weekly_challenge', 'mini_quiz', 'placement', 'ai_suggest', 'manual'],
    }),
    __metadata("design:type", String)
], RoadmapUpdateLog.prototype, "trigger_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], RoadmapUpdateLog.prototype, "trigger_ref_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], RoadmapUpdateLog.prototype, "score_at_change", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, nullable: true }),
    __metadata("design:type", String)
], RoadmapUpdateLog.prototype, "reason_note", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], RoadmapUpdateLog.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_section_entity_1.CourseSection),
    (0, typeorm_1.JoinColumn)({ name: 'section_id' }),
    __metadata("design:type", course_section_entity_1.CourseSection)
], RoadmapUpdateLog.prototype, "section", void 0);
exports.RoadmapUpdateLog = RoadmapUpdateLog = __decorate([
    (0, typeorm_1.Entity)('roadmap_update_log')
], RoadmapUpdateLog);
//# sourceMappingURL=roadmap-update-log.entity.js.map