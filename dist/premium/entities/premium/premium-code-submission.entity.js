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
exports.PremiumCodeSubmission = void 0;
const typeorm_1 = require("typeorm");
const premium_exercise_entity_1 = require("./premium-exercise.entity");
let PremiumCodeSubmission = class PremiumCodeSubmission {
};
exports.PremiumCodeSubmission = PremiumCodeSubmission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "submission_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'longtext' }),
    __metadata("design:type", String)
], PremiumCodeSubmission.prototype, "submitted_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 20, default: 'java' }),
    __metadata("design:type", String)
], PremiumCodeSubmission.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['run', 'submit'],
        default: 'submit',
    }),
    __metadata("design:type", String)
], PremiumCodeSubmission.prototype, "submission_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: [
            'pending',
            'accepted',
            'wrong_answer',
            'time_limit',
            'runtime_error',
            'compile_error',
            'memory_exceeded',
        ],
    }),
    __metadata("design:type", String)
], PremiumCodeSubmission.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "execution_time_ms", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "memory_used_mb", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "test_cases_passed", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumCodeSubmission.prototype, "total_test_cases", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], PremiumCodeSubmission.prototype, "test_results", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PremiumCodeSubmission.prototype, "ai_feedback", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumCodeSubmission.prototype, "submitted_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => premium_exercise_entity_1.PremiumExercise, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", premium_exercise_entity_1.PremiumExercise)
], PremiumCodeSubmission.prototype, "exercise", void 0);
exports.PremiumCodeSubmission = PremiumCodeSubmission = __decorate([
    (0, typeorm_1.Entity)('code_submissions')
], PremiumCodeSubmission);
//# sourceMappingURL=premium-code-submission.entity.js.map