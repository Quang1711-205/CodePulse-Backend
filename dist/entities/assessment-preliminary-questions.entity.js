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
exports.AssessmentPreliminaryQuestion = void 0;
const typeorm_1 = require("typeorm");
const assessment_attempts_entity_1 = require("./assessment-attempts.entity");
let AssessmentPreliminaryQuestion = class AssessmentPreliminaryQuestion {
};
exports.AssessmentPreliminaryQuestion = AssessmentPreliminaryQuestion;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], AssessmentPreliminaryQuestion.prototype, "prelim_question_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentPreliminaryQuestion.prototype, "attempt_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssessmentPreliminaryQuestion.prototype, "question_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "question_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "option_a", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "option_b", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "option_c", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "option_d", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['A', 'B', 'C', 'D'] }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "correct_answer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['A', 'B', 'C', 'D'], nullable: true }),
    __metadata("design:type", String)
], AssessmentPreliminaryQuestion.prototype, "user_answer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AssessmentPreliminaryQuestion.prototype, "is_correct", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], AssessmentPreliminaryQuestion.prototype, "points", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => assessment_attempts_entity_1.AssessmentAttempt, attempt => attempt.preliminary_questions, { onDelete: 'CASCADE' }),
    __metadata("design:type", assessment_attempts_entity_1.AssessmentAttempt)
], AssessmentPreliminaryQuestion.prototype, "attempt", void 0);
exports.AssessmentPreliminaryQuestion = AssessmentPreliminaryQuestion = __decorate([
    (0, typeorm_1.Entity)('assessment_preliminary_questions'),
    (0, typeorm_1.Index)(['attempt'])
], AssessmentPreliminaryQuestion);
//# sourceMappingURL=assessment-preliminary-questions.entity.js.map