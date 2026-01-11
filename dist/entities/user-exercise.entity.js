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
exports.UserExercise = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_entity_1 = require("./exercise.entity");
const user_exercise_submission_entity_1 = require("./user-exercise-submission.entity");
let UserExercise = class UserExercise {
};
exports.UserExercise = UserExercise;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserExercise.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", Number)
], UserExercise.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exercise_id' }),
    __metadata("design:type", Number)
], UserExercise.prototype, "exerciseId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['not_started', 'completed'], default: 'not_started' }),
    __metadata("design:type", String)
], UserExercise.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_submission_id', nullable: true }),
    __metadata("design:type", Number)
], UserExercise.prototype, "lastSubmissionId", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { name: 'code_submitted', nullable: true }),
    __metadata("design:type", String)
], UserExercise.prototype, "codeSubmitted", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { nullable: true }),
    __metadata("design:type", String)
], UserExercise.prototype, "feedback", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'attempts_count', default: 0 }),
    __metadata("design:type", Number)
], UserExercise.prototype, "attemptsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_submitted_at', nullable: true }),
    __metadata("design:type", Date)
], UserExercise.prototype, "firstSubmittedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_submitted_at', nullable: true }),
    __metadata("design:type", Date)
], UserExercise.prototype, "lastSubmittedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.exercises, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserExercise.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.userExercises, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], UserExercise.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_exercise_submission_entity_1.UserExerciseSubmission, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'last_submission_id' }),
    __metadata("design:type", user_exercise_submission_entity_1.UserExerciseSubmission)
], UserExercise.prototype, "lastSubmission", void 0);
exports.UserExercise = UserExercise = __decorate([
    (0, typeorm_1.Entity)('user_exercises')
], UserExercise);
//# sourceMappingURL=user-exercise.entity.js.map