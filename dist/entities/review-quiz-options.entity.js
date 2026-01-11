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
exports.ReviewQuizOption = void 0;
const typeorm_1 = require("typeorm");
const review_quiz_questions_entity_1 = require("./review-quiz-questions.entity");
const review_quiz_answers_entity_1 = require("./review-quiz-answers.entity");
let ReviewQuizOption = class ReviewQuizOption {
};
exports.ReviewQuizOption = ReviewQuizOption;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ReviewQuizOption.prototype, "option_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReviewQuizOption.prototype, "question_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ReviewQuizOption.prototype, "option_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ReviewQuizOption.prototype, "is_correct", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ReviewQuizOption.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => review_quiz_questions_entity_1.ReviewQuizQuestion, question => question.options, { onDelete: 'CASCADE' }),
    __metadata("design:type", review_quiz_questions_entity_1.ReviewQuizQuestion)
], ReviewQuizOption.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => review_quiz_answers_entity_1.ReviewQuizAnswer, answer => answer.selected_option),
    __metadata("design:type", Array)
], ReviewQuizOption.prototype, "answers", void 0);
exports.ReviewQuizOption = ReviewQuizOption = __decorate([
    (0, typeorm_1.Entity)('review_quiz_options')
], ReviewQuizOption);
//# sourceMappingURL=review-quiz-options.entity.js.map