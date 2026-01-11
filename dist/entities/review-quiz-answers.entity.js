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
exports.ReviewQuizAnswer = void 0;
const typeorm_1 = require("typeorm");
const review_quiz_attempts_entity_1 = require("./review-quiz-attempts.entity");
const review_quiz_questions_entity_1 = require("./review-quiz-questions.entity");
const review_quiz_options_entity_1 = require("./review-quiz-options.entity");
let ReviewQuizAnswer = class ReviewQuizAnswer {
};
exports.ReviewQuizAnswer = ReviewQuizAnswer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ReviewQuizAnswer.prototype, "answer_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAnswer.prototype, "attempt_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAnswer.prototype, "question_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ReviewQuizAnswer.prototype, "selected_option_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ReviewQuizAnswer.prototype, "is_correct", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ReviewQuizAnswer.prototype, "points_earned", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ReviewQuizAnswer.prototype, "answered_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => review_quiz_attempts_entity_1.ReviewQuizAttempt, attempt => attempt.answers, { onDelete: 'CASCADE' }),
    __metadata("design:type", review_quiz_attempts_entity_1.ReviewQuizAttempt)
], ReviewQuizAnswer.prototype, "attempt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => review_quiz_questions_entity_1.ReviewQuizQuestion, question => question.answers, { onDelete: 'CASCADE' }),
    __metadata("design:type", review_quiz_questions_entity_1.ReviewQuizQuestion)
], ReviewQuizAnswer.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => review_quiz_options_entity_1.ReviewQuizOption, option => option.answers, { onDelete: 'SET NULL' }),
    __metadata("design:type", review_quiz_options_entity_1.ReviewQuizOption)
], ReviewQuizAnswer.prototype, "selected_option", void 0);
exports.ReviewQuizAnswer = ReviewQuizAnswer = __decorate([
    (0, typeorm_1.Entity)('review_quiz_answers'),
    (0, typeorm_1.Index)(['attempt'])
], ReviewQuizAnswer);
//# sourceMappingURL=review-quiz-answers.entity.js.map