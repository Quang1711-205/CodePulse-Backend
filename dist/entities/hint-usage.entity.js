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
exports.HintUsage = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_entity_1 = require("./exercise.entity");
const exercise_steps_entity_1 = require("./exercise-steps.entity");
const common_mistakes_entity_1 = require("./common-mistakes.entity");
let HintUsage = class HintUsage {
};
exports.HintUsage = HintUsage;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], HintUsage.prototype, "hint_usage_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], HintUsage.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], HintUsage.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], HintUsage.prototype, "step_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], HintUsage.prototype, "mistake_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['step', 'mistake', 'ai_generated'] }),
    __metadata("design:type", String)
], HintUsage.prototype, "hint_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], HintUsage.prototype, "hint_content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], HintUsage.prototype, "points_spent", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], HintUsage.prototype, "used_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.hint_usages, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], HintUsage.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.hint_usages, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], HintUsage.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_steps_entity_1.ExerciseStep, step => step.hint_usages, { onDelete: 'SET NULL' }),
    __metadata("design:type", exercise_steps_entity_1.ExerciseStep)
], HintUsage.prototype, "step", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => common_mistakes_entity_1.CommonMistake, mistake => mistake.hint_usages, { onDelete: 'SET NULL' }),
    __metadata("design:type", common_mistakes_entity_1.CommonMistake)
], HintUsage.prototype, "mistake", void 0);
exports.HintUsage = HintUsage = __decorate([
    (0, typeorm_1.Entity)('hint_usage'),
    (0, typeorm_1.Index)(['user', 'exercise'])
], HintUsage);
//# sourceMappingURL=hint-usage.entity.js.map