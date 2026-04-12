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
exports.PremiumUserExerciseStatus = void 0;
const typeorm_1 = require("typeorm");
const premium_exercise_entity_1 = require("./premium-exercise.entity");
let PremiumUserExerciseStatus = class PremiumUserExerciseStatus {
};
exports.PremiumUserExerciseStatus = PremiumUserExerciseStatus;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumUserExerciseStatus.prototype, "status_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserExerciseStatus.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumUserExerciseStatus.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['not_started', 'in_progress', 'completed'],
        default: 'not_started',
    }),
    __metadata("design:type", String)
], PremiumUserExerciseStatus.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], PremiumUserExerciseStatus.prototype, "best_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', default: 0 }),
    __metadata("design:type", Number)
], PremiumUserExerciseStatus.prototype, "attempt_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumUserExerciseStatus.prototype, "last_submitted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], PremiumUserExerciseStatus.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserExerciseStatus.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], PremiumUserExerciseStatus.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => premium_exercise_entity_1.PremiumExercise, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", premium_exercise_entity_1.PremiumExercise)
], PremiumUserExerciseStatus.prototype, "exercise", void 0);
exports.PremiumUserExerciseStatus = PremiumUserExerciseStatus = __decorate([
    (0, typeorm_1.Entity)('user_exercise_status'),
    (0, typeorm_1.Index)('uq_user_exercise', ['user_id', 'exercise_id'], { unique: true }),
    (0, typeorm_1.Index)('idx_user_status', ['user_id', 'status'])
], PremiumUserExerciseStatus);
//# sourceMappingURL=premium-user-exercise-status.entity.js.map