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
exports.LessonReviewQuiz = void 0;
const typeorm_1 = require("typeorm");
const lesson_entity_1 = require("./lesson.entity");
const review_quiz_questions_entity_1 = require("./review-quiz-questions.entity");
const review_quiz_attempts_entity_1 = require("./review-quiz-attempts.entity");
const typeorm_2 = require("typeorm");
let LessonReviewQuiz = class LessonReviewQuiz {
};
exports.LessonReviewQuiz = LessonReviewQuiz;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], LessonReviewQuiz.prototype, "review_quiz_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], LessonReviewQuiz.prototype, "lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], LessonReviewQuiz.prototype, "quiz_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], LessonReviewQuiz.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 10 }),
    __metadata("design:type", Number)
], LessonReviewQuiz.prototype, "time_limit_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 70 }),
    __metadata("design:type", Number)
], LessonReviewQuiz.prototype, "passing_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 10 }),
    __metadata("design:type", Number)
], LessonReviewQuiz.prototype, "xp_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], LessonReviewQuiz.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], LessonReviewQuiz.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_entity_1.Lesson, lesson => lesson.review_quizzes, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], LessonReviewQuiz.prototype, "lesson", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_questions_entity_1.ReviewQuizQuestion, question => question.quiz),
    __metadata("design:type", Array)
], LessonReviewQuiz.prototype, "questions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_attempts_entity_1.ReviewQuizAttempt, attempt => attempt.quiz),
    __metadata("design:type", Array)
], LessonReviewQuiz.prototype, "attempts", void 0);
exports.LessonReviewQuiz = LessonReviewQuiz = __decorate([
    (0, typeorm_1.Entity)('lesson_review_quizzes'),
    (0, typeorm_1.Index)(['lesson'])
], LessonReviewQuiz);
//# sourceMappingURL=lesson-review-quizzes.entity.js.map