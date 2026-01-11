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
exports.AssessmentAdvancedExercise = void 0;
const typeorm_1 = require("typeorm");
const assessment_attempts_entity_1 = require("./assessment-attempts.entity");
let AssessmentAdvancedExercise = class AssessmentAdvancedExercise {
};
exports.AssessmentAdvancedExercise = AssessmentAdvancedExercise;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], AssessmentAdvancedExercise.prototype, "adv_exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentAdvancedExercise.prototype, "attempt_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentAdvancedExercise.prototype, "exercise_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "problem_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "problem_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "input_format", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "output_format", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "sample_input", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "sample_output", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "user_submitted_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AssessmentAdvancedExercise.prototype, "ai_evaluation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AssessmentAdvancedExercise.prototype, "points_earned", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 20 }),
    __metadata("design:type", Number)
], AssessmentAdvancedExercise.prototype, "max_points", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => assessment_attempts_entity_1.AssessmentAttempt, attempt => attempt.advanced_exercises, { onDelete: 'CASCADE' }),
    __metadata("design:type", assessment_attempts_entity_1.AssessmentAttempt)
], AssessmentAdvancedExercise.prototype, "attempt", void 0);
exports.AssessmentAdvancedExercise = AssessmentAdvancedExercise = __decorate([
    (0, typeorm_1.Entity)('assessment_advanced_exercises'),
    (0, typeorm_1.Index)(['attempt'])
], AssessmentAdvancedExercise);
//# sourceMappingURL=assessment-advanced-exercises.entity.js.map