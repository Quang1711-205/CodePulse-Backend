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
exports.ReviewQuizAttempt = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const lesson_review_quizzes_entity_1 = require("./lesson-review-quizzes.entity");
const review_quiz_answers_entity_1 = require("./review-quiz-answers.entity");
let ReviewQuizAttempt = class ReviewQuizAttempt {
};
exports.ReviewQuizAttempt = ReviewQuizAttempt;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "attempt_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "review_quiz_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "total_points", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2 }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "percentage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['excellent', 'good', 'passed', 'failed'] }),
    __metadata("design:type", String)
], ReviewQuizAttempt.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ReviewQuizAttempt.prototype, "time_spent_seconds", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ReviewQuizAttempt.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ReviewQuizAttempt.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.quiz_attempts, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], ReviewQuizAttempt.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_review_quizzes_entity_1.LessonReviewQuiz, quiz => quiz.attempts, { onDelete: 'CASCADE' }),
    __metadata("design:type", lesson_review_quizzes_entity_1.LessonReviewQuiz)
], ReviewQuizAttempt.prototype, "quiz", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_answers_entity_1.ReviewQuizAnswer, answer => answer.attempt),
    __metadata("design:type", Array)
], ReviewQuizAttempt.prototype, "answers", void 0);
exports.ReviewQuizAttempt = ReviewQuizAttempt = __decorate([
    (0, typeorm_1.Entity)('review_quiz_attempts'),
    (0, typeorm_1.Index)(['user', 'quiz', 'completed_at'])
], ReviewQuizAttempt);
//# sourceMappingURL=review-quiz-attempts.entity.js.map