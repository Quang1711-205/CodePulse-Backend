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
exports.ExerciseStep = void 0;
const typeorm_1 = require("typeorm");
const exercise_entity_1 = require("./exercise.entity");
const hint_usage_entity_1 = require("./hint-usage.entity");
const typeorm_2 = require("typeorm");
const typeorm_3 = require("typeorm");
let ExerciseStep = class ExerciseStep {
};
exports.ExerciseStep = ExerciseStep;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ExerciseStep.prototype, "step_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ExerciseStep.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ExerciseStep.prototype, "step_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ExerciseStep.prototype, "step_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ExerciseStep.prototype, "hint_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ExerciseStep.prototype, "code_at_step", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ExerciseStep.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.steps, { onDelete: 'CASCADE' }),
    (0, typeorm_3.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], ExerciseStep.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_2.OneToMany)(() => hint_usage_entity_1.HintUsage, usage => usage.step),
    __metadata("design:type", Array)
], ExerciseStep.prototype, "hint_usages", void 0);
exports.ExerciseStep = ExerciseStep = __decorate([
    (0, typeorm_1.Entity)('exercise_steps'),
    (0, typeorm_1.Index)(['exercise', 'step_number'])
], ExerciseStep);
//# sourceMappingURL=exercise-steps.entity.js.map