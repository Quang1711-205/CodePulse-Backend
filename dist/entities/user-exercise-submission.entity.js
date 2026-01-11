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
exports.UserExerciseSubmission = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_entity_1 = require("./exercise.entity");
let UserExerciseSubmission = class UserExerciseSubmission {
};
exports.UserExerciseSubmission = UserExerciseSubmission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserExerciseSubmission.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", Number)
], UserExerciseSubmission.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exercise_id' }),
    __metadata("design:type", Number)
], UserExerciseSubmission.prototype, "exerciseId", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { name: 'code_submitted' }),
    __metadata("design:type", String)
], UserExerciseSubmission.prototype, "codeSubmitted", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { nullable: true }),
    __metadata("design:type", String)
], UserExerciseSubmission.prototype, "feedback", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['pass', 'fail'], default: 'fail' }),
    __metadata("design:type", String)
], UserExerciseSubmission.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], UserExerciseSubmission.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.submissions, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserExerciseSubmission.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.submissions, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], UserExerciseSubmission.prototype, "exercise", void 0);
exports.UserExerciseSubmission = UserExerciseSubmission = __decorate([
    (0, typeorm_1.Entity)('user_exercise_submissions')
], UserExerciseSubmission);
//# sourceMappingURL=user-exercise-submission.entity.js.map