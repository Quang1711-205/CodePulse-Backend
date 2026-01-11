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
exports.SubmissionTestResult = void 0;
const typeorm_1 = require("typeorm");
const exercise_submissions_entity_1 = require("./exercise-submissions.entity");
const test_case_entity_1 = require("./test-case.entity");
let SubmissionTestResult = class SubmissionTestResult {
};
exports.SubmissionTestResult = SubmissionTestResult;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], SubmissionTestResult.prototype, "result_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], SubmissionTestResult.prototype, "submission_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], SubmissionTestResult.prototype, "test_case_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['passed', 'failed', 'error', 'timeout'] }),
    __metadata("design:type", String)
], SubmissionTestResult.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], SubmissionTestResult.prototype, "actual_output", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], SubmissionTestResult.prototype, "execution_time_ms", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], SubmissionTestResult.prototype, "error_message", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_submissions_entity_1.ExerciseSubmission, submission => submission.test_results, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_submissions_entity_1.ExerciseSubmission)
], SubmissionTestResult.prototype, "submission", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => test_case_entity_1.TestCase, test_case => test_case.submission_results, { onDelete: 'CASCADE' }),
    __metadata("design:type", test_case_entity_1.TestCase)
], SubmissionTestResult.prototype, "test_case", void 0);
exports.SubmissionTestResult = SubmissionTestResult = __decorate([
    (0, typeorm_1.Entity)('submission_test_results'),
    (0, typeorm_1.Index)(['submission'])
], SubmissionTestResult);
//# sourceMappingURL=submission-test-results.entity.js.map