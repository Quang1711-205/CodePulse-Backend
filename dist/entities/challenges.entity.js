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
exports.Challenge = void 0;
const typeorm_1 = require("typeorm");
const path_sections_entity_1 = require("./path-sections.entity");
const lesson_entity_1 = require("./lesson.entity");
const badges_entity_1 = require("./badges.entity");
const user_challenges_entity_1 = require("./user-challenges.entity");
const exercise_comments_entity_1 = require("./exercise-comments.entity");
const typeorm_2 = require("typeorm");
let Challenge = class Challenge {
};
exports.Challenge = Challenge;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Challenge.prototype, "challenge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Challenge.prototype, "challenge_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Challenge.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['daily', 'section', 'milestone', 'special'] }),
    __metadata("design:type", String)
], Challenge.prototype, "challenge_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['easy', 'medium', 'hard'], nullable: true }),
    __metadata("design:type", String)
], Challenge.prototype, "difficulty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], Challenge.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Challenge.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Challenge.prototype, "lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['complete_exercises', 'complete_quiz', 'earn_xp', 'streak_days', 'submit_count', 'pass_assessment'] }),
    __metadata("design:type", String)
], Challenge.prototype, "requirement_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Challenge.prototype, "requirement_value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], Challenge.prototype, "requirement_details", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Challenge.prototype, "estimated_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Challenge.prototype, "xp_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Challenge.prototype, "hint_points_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Challenge.prototype, "badge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Challenge.prototype, "is_repeatable", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Challenge.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Challenge.prototype, "valid_from", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Challenge.prototype, "valid_to", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Challenge.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Challenge.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => path_sections_entity_1.PathSection, section => section.challenges, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'section_id' }),
    __metadata("design:type", path_sections_entity_1.PathSection)
], Challenge.prototype, "section", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_entity_1.Lesson, lesson => lesson.challenges, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], Challenge.prototype, "lesson", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => badges_entity_1.Badge, badge => badge.challenges, { onDelete: 'SET NULL' }),
    (0, typeorm_2.JoinColumn)({ name: 'badge_id' }),
    __metadata("design:type", badges_entity_1.Badge)
], Challenge.prototype, "badge", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_challenges_entity_1.UserChallenge, user_challenge => user_challenge.challenge),
    __metadata("design:type", Array)
], Challenge.prototype, "user_challenges", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_comments_entity_1.ExerciseComment, comment => comment.challenge),
    __metadata("design:type", Array)
], Challenge.prototype, "comments", void 0);
exports.Challenge = Challenge = __decorate([
    (0, typeorm_1.Entity)('challenges'),
    (0, typeorm_1.Index)(['challenge_type', 'is_active'])
], Challenge);
//# sourceMappingURL=challenges.entity.js.map