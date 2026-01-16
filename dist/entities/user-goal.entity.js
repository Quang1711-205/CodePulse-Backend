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
exports.UserGoal = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
let UserGoal = class UserGoal {
};
exports.UserGoal = UserGoal;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'goal_id' }),
    __metadata("design:type", Number)
], UserGoal.prototype, "goalId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", Number)
], UserGoal.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'goal_type',
        type: 'enum',
        enum: ['daily', 'weekly', 'monthly', 'custom'],
        default: 'daily',
    }),
    __metadata("design:type", String)
], UserGoal.prototype, "goalType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'target_type', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], UserGoal.prototype, "targetType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'target_value', type: 'int' }),
    __metadata("design:type", Number)
], UserGoal.prototype, "targetValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_value', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserGoal.prototype, "currentValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_completed', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], UserGoal.prototype, "isCompleted", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], UserGoal.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'date' }),
    __metadata("design:type", Date)
], UserGoal.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'date' }),
    __metadata("design:type", Date)
], UserGoal.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'completed_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserGoal.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], UserGoal.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], UserGoal.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserGoal.prototype, "user", void 0);
exports.UserGoal = UserGoal = __decorate([
    (0, typeorm_1.Entity)('user_goals')
], UserGoal);
//# sourceMappingURL=user-goal.entity.js.map