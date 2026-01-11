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
exports.ComprehensiveAssessment = void 0;
const typeorm_1 = require("typeorm");
const path_sections_entity_1 = require("./path-sections.entity");
const assessment_attempts_entity_1 = require("./assessment-attempts.entity");
let ComprehensiveAssessment = class ComprehensiveAssessment {
};
exports.ComprehensiveAssessment = ComprehensiveAssessment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ComprehensiveAssessment.prototype, "assessment_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ComprehensiveAssessment.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['preliminary', 'advanced'] }),
    __metadata("design:type", String)
], ComprehensiveAssessment.prototype, "assessment_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], ComprehensiveAssessment.prototype, "assessment_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ComprehensiveAssessment.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ComprehensiveAssessment.prototype, "time_limit_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 70 }),
    __metadata("design:type", Number)
], ComprehensiveAssessment.prototype, "passing_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 50 }),
    __metadata("design:type", Number)
], ComprehensiveAssessment.prototype, "xp_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ComprehensiveAssessment.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ComprehensiveAssessment.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => path_sections_entity_1.PathSection, section => section.assessments, { onDelete: 'CASCADE' }),
    __metadata("design:type", path_sections_entity_1.PathSection)
], ComprehensiveAssessment.prototype, "section", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => assessment_attempts_entity_1.AssessmentAttempt, attempt => attempt.assessment),
    __metadata("design:type", Array)
], ComprehensiveAssessment.prototype, "attempts", void 0);
exports.ComprehensiveAssessment = ComprehensiveAssessment = __decorate([
    (0, typeorm_1.Entity)('comprehensive_assessments'),
    (0, typeorm_1.Index)(['section', 'assessment_type'])
], ComprehensiveAssessment);
//# sourceMappingURL=comprehensive-assessments.entity.js.map