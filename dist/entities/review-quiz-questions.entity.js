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
exports.ReviewQuizQuestion = void 0;
const typeorm_1 = require("typeorm");
const lesson_review_quizzes_entity_1 = require("./lesson-review-quizzes.entity");
const review_quiz_options_entity_1 = require("./review-quiz-options.entity");
const review_quiz_answers_entity_1 = require("./review-quiz-answers.entity");
let ReviewQuizQuestion = class ReviewQuizQuestion {
};
exports.ReviewQuizQuestion = ReviewQuizQuestion;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ReviewQuizQuestion.prototype, "question_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizQuestion.prototype, "review_quiz_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ReviewQuizQuestion.prototype, "question_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ReviewQuizQuestion.prototype, "code_snippet", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], ReviewQuizQuestion.prototype, "points", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ReviewQuizQuestion.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ReviewQuizQuestion.prototype, "explanation", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_review_quizzes_entity_1.LessonReviewQuiz, quiz => quiz.questions, { onDelete: 'CASCADE' }),
    __metadata("design:type", lesson_review_quizzes_entity_1.LessonReviewQuiz)
], ReviewQuizQuestion.prototype, "quiz", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_options_entity_1.ReviewQuizOption, option => option.question),
    __metadata("design:type", Array)
], ReviewQuizQuestion.prototype, "options", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_answers_entity_1.ReviewQuizAnswer, answer => answer.question),
    __metadata("design:type", Array)
], ReviewQuizQuestion.prototype, "answers", void 0);
exports.ReviewQuizQuestion = ReviewQuizQuestion = __decorate([
    (0, typeorm_1.Entity)('review_quiz_questions'),
    (0, typeorm_1.Index)(['quiz', 'display_order'])
], ReviewQuizQuestion);
//# sourceMappingURL=review-quiz-questions.entity.js.map