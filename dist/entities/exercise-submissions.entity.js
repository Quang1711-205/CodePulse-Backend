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
exports.ExerciseSubmission = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_entity_1 = require("./exercise.entity");
const submission_test_results_entity_1 = require("./submission-test-results.entity");
const typeorm_2 = require("typeorm");
let ExerciseSubmission = class ExerciseSubmission {
};
exports.ExerciseSubmission = ExerciseSubmission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "submission_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ExerciseSubmission.prototype, "submitted_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 20, default: 'java' }),
    __metadata("design:type", String)
], ExerciseSubmission.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['pending', 'accepted', 'wrong_answer', 'time_limit', 'runtime_error', 'compile_error'] }),
    __metadata("design:type", String)
], ExerciseSubmission.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 5, nullable: true }),
    __metadata("design:type", String)
], ExerciseSubmission.prototype, "performance_grade", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "execution_time_ms", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "memory_used_mb", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "test_cases_passed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ExerciseSubmission.prototype, "total_test_cases", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ExerciseSubmission.prototype, "ai_feedback", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ExerciseSubmission.prototype, "submitted_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.exercise_submissions, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], ExerciseSubmission.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.submissions, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], ExerciseSubmission.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => submission_test_results_entity_1.SubmissionTestResult, result => result.submission),
    __metadata("design:type", Array)
], ExerciseSubmission.prototype, "test_results", void 0);
exports.ExerciseSubmission = ExerciseSubmission = __decorate([
    (0, typeorm_1.Entity)('exercise_submissions'),
    (0, typeorm_1.Index)(['user', 'exercise', 'submitted_at']),
    (0, typeorm_1.Index)(['exercise'])
], ExerciseSubmission);
//# sourceMappingURL=exercise-submissions.entity.js.map