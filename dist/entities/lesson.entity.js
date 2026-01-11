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
exports.Lesson = void 0;
const typeorm_1 = require("typeorm");
const path_sections_entity_1 = require("./path-sections.entity");
const exercise_entity_1 = require("./exercise.entity");
const lesson_review_quizzes_entity_1 = require("./lesson-review-quizzes.entity");
const user_lesson_progress_entity_1 = require("./user-lesson-progress.entity");
const chat_history_entity_1 = require("./chat-history.entity");
const chatbot_knowledge_base_entity_1 = require("./chatbot-knowledge-base.entity");
const challenges_entity_1 = require("./challenges.entity");
const typeorm_2 = require("typeorm");
let Lesson = class Lesson {
};
exports.Lesson = Lesson;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Lesson.prototype, "lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Lesson.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Lesson.prototype, "lesson_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Lesson.prototype, "lesson_content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Lesson.prototype, "estimated_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Lesson.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 10 }),
    __metadata("design:type", Number)
], Lesson.prototype, "xp_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Lesson.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Lesson.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Lesson.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => path_sections_entity_1.PathSection, section => section.lessons, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'section_id' }),
    __metadata("design:type", path_sections_entity_1.PathSection)
], Lesson.prototype, "section", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_entity_1.Exercise, exercise => exercise.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "exercises", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => lesson_review_quizzes_entity_1.LessonReviewQuiz, quiz => quiz.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "review_quizzes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_lesson_progress_entity_1.UserLessonProgress, progress => progress.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "user_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chat_history_entity_1.ChatHistory, history => history.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "chat_histories", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chatbot_knowledge_base_entity_1.ChatbotKnowledgeBase, kb => kb.related_lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "knowledge_bases", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => challenges_entity_1.Challenge, challenge => challenge.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "challenges", void 0);
exports.Lesson = Lesson = __decorate([
    (0, typeorm_1.Entity)('lessons'),
    (0, typeorm_1.Index)(['section', 'display_order'])
], Lesson);
//# sourceMappingURL=lesson.entity.js.map