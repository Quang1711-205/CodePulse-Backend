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
exports.PathSection = void 0;
const typeorm_1 = require("typeorm");
const learning_path_entity_1 = require("./learning-path.entity");
const lesson_entity_1 = require("./lesson.entity");
const comprehensive_assessments_entity_1 = require("./comprehensive-assessments.entity");
const user_section_progress_entity_1 = require("./user-section-progress.entity");
const challenges_entity_1 = require("./challenges.entity");
const chatbot_knowledge_base_entity_1 = require("./chatbot-knowledge-base.entity");
const typeorm_2 = require("typeorm");
let PathSection = class PathSection {
};
exports.PathSection = PathSection;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PathSection.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], PathSection.prototype, "path_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], PathSection.prototype, "section_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PathSection.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PathSection.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], PathSection.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PathSection.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => learning_path_entity_1.LearningPath, path => path.sections, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'path_id' }),
    __metadata("design:type", learning_path_entity_1.LearningPath)
], PathSection.prototype, "path", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => lesson_entity_1.Lesson, lesson => lesson.section),
    __metadata("design:type", Array)
], PathSection.prototype, "lessons", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => comprehensive_assessments_entity_1.ComprehensiveAssessment, assessment => assessment.section),
    __metadata("design:type", Array)
], PathSection.prototype, "assessments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_section_progress_entity_1.UserSectionProgress, progress => progress.section),
    __metadata("design:type", Array)
], PathSection.prototype, "user_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => challenges_entity_1.Challenge, challenge => challenge.section),
    __metadata("design:type", Array)
], PathSection.prototype, "challenges", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chatbot_knowledge_base_entity_1.ChatbotKnowledgeBase, kb => kb.related_section),
    __metadata("design:type", Array)
], PathSection.prototype, "knowledge_bases", void 0);
exports.PathSection = PathSection = __decorate([
    (0, typeorm_1.Entity)('path_sections'),
    (0, typeorm_1.Index)(['path', 'display_order'])
], PathSection);
//# sourceMappingURL=path-sections.entity.js.map