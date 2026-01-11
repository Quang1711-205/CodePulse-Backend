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
exports.AssessmentAttempt = void 0;
const typeorm_1 = require("typeorm");
const comprehensive_assessments_entity_1 = require("./comprehensive-assessments.entity");
const assessment_preliminary_questions_entity_1 = require("./assessment-preliminary-questions.entity");
const assessment_advanced_exercises_entity_1 = require("./assessment-advanced-exercises.entity");
const user_entity_1 = require("./user.entity");
let AssessmentAttempt = class AssessmentAttempt {
};
exports.AssessmentAttempt = AssessmentAttempt;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "attempt_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "assessment_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['preliminary', 'advanced'] }),
    __metadata("design:type", String)
], AssessmentAttempt.prototype, "assessment_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], AssessmentAttempt.prototype, "ai_generated_questions", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], AssessmentAttempt.prototype, "user_answers", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAttempt.prototype, "ai_feedback", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "total_points", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "percentage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['excellent', 'good', 'passed', 'failed'] }),
    __metadata("design:type", String)
], AssessmentAttempt.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], AssessmentAttempt.prototype, "time_spent_seconds", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AssessmentAttempt.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AssessmentAttempt.prototype, "submitted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AssessmentAttempt.prototype, "graded_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.assessment_attempts, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], AssessmentAttempt.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => comprehensive_assessments_entity_1.ComprehensiveAssessment, assessment => assessment.attempts, { onDelete: 'CASCADE' }),
    __metadata("design:type", comprehensive_assessments_entity_1.ComprehensiveAssessment)
], AssessmentAttempt.prototype, "assessment", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => assessment_preliminary_questions_entity_1.AssessmentPreliminaryQuestion, question => question.attempt),
    __metadata("design:type", Array)
], AssessmentAttempt.prototype, "preliminary_questions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => assessment_advanced_exercises_entity_1.AssessmentAdvancedExercise, exercise => exercise.attempt),
    __metadata("design:type", Array)
], AssessmentAttempt.prototype, "advanced_exercises", void 0);
exports.AssessmentAttempt = AssessmentAttempt = __decorate([
    (0, typeorm_1.Entity)('assessment_attempts'),
    (0, typeorm_1.Index)(['user', 'assessment', 'submitted_at'])
], AssessmentAttempt);
//# sourceMappingURL=assessment-attempts.entity.js.map