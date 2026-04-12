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
exports.ChatbotKnowledgeBase = void 0;
const typeorm_1 = require("typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("./lesson.entity");
const exercise_entity_1 = require("./exercise.entity");
const path_sections_entity_1 = require("./path-sections.entity");
let ChatbotKnowledgeBase = class ChatbotKnowledgeBase {
};
exports.ChatbotKnowledgeBase = ChatbotKnowledgeBase;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "kb_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "question_keywords", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 500, nullable: true }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "question_pattern", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "answer_content", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50, default: 'java' }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "programming_language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, default: 1 }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "confidence_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "usage_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "success_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "feedback_positive", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "feedback_negative", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ChatbotKnowledgeBase.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ChatbotKnowledgeBase.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], ChatbotKnowledgeBase.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "related_lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "related_exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], ChatbotKnowledgeBase.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], ChatbotKnowledgeBase.prototype, "embedding_json", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50, nullable: true }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "source_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "source_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ChatbotKnowledgeBase.prototype, "last_synced_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "sub_category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' }),
    __metadata("design:type", String)
], ChatbotKnowledgeBase.prototype, "difficulty_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ChatbotKnowledgeBase.prototype, "related_section_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_entity_1.Lesson, lesson => lesson.knowledge_bases, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'related_lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], ChatbotKnowledgeBase.prototype, "related_lesson", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.knowledge_bases, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'related_exercise_id' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], ChatbotKnowledgeBase.prototype, "related_exercise", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => path_sections_entity_1.PathSection, section => section.knowledge_bases, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'related_section_id' }),
    __metadata("design:type", path_sections_entity_1.PathSection)
], ChatbotKnowledgeBase.prototype, "related_section", void 0);
exports.ChatbotKnowledgeBase = ChatbotKnowledgeBase = __decorate([
    (0, typeorm_1.Entity)('chatbot_knowledge_base'),
    (0, typeorm_1.Index)('idx_keywords', ['question_keywords'], { fulltext: true }),
    (0, typeorm_1.Index)(['category', 'programming_language']),
    (0, typeorm_1.Index)(['source_type', 'source_id']),
    (0, typeorm_1.Index)(['difficulty_level']),
    (0, typeorm_1.Index)(['sub_category']),
    (0, typeorm_1.Index)(['related_section'])
], ChatbotKnowledgeBase);
//# sourceMappingURL=chatbot-knowledge-base.entity.js.map