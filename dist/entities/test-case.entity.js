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
exports.TestCase = void 0;
const typeorm_1 = require("typeorm");
const exercise_entity_1 = require("./exercise.entity");
const submission_test_results_entity_1 = require("./submission-test-results.entity");
const typeorm_2 = require("typeorm");
const typeorm_3 = require("typeorm");
let TestCase = class TestCase {
};
exports.TestCase = TestCase;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], TestCase.prototype, "test_case_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], TestCase.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], TestCase.prototype, "input_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], TestCase.prototype, "expected_output", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], TestCase.prototype, "is_sample", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], TestCase.prototype, "is_hidden", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], TestCase.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], TestCase.prototype, "points", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1000 }),
    __metadata("design:type", Number)
], TestCase.prototype, "time_limit_ms", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 128 }),
    __metadata("design:type", Number)
], TestCase.prototype, "memory_limit_mb", void 0);
__decorate([
    (0, typeorm_3.CreateDateColumn)(),
    __metadata("design:type", Date)
], TestCase.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.test_cases, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], TestCase.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_2.OneToMany)(() => submission_test_results_entity_1.SubmissionTestResult, result => result.test_case),
    __metadata("design:type", Array)
], TestCase.prototype, "submission_results", void 0);
exports.TestCase = TestCase = __decorate([
    (0, typeorm_1.Entity)('test_cases'),
    (0, typeorm_1.Index)(['exercise'])
], TestCase);
//# sourceMappingURL=test-case.entity.js.map