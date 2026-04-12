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
exports.PremiumTestCase = void 0;
const typeorm_1 = require("typeorm");
const premium_exercise_entity_1 = require("./premium-exercise.entity");
let PremiumTestCase = class PremiumTestCase {
};
exports.PremiumTestCase = PremiumTestCase;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "test_case_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'input', type: 'text' }),
    __metadata("design:type", String)
], PremiumTestCase.prototype, "input", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], PremiumTestCase.prototype, "expected_output", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "is_sample", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "is_hidden", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 1 }),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "score_weight", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], PremiumTestCase.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => premium_exercise_entity_1.PremiumExercise, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", premium_exercise_entity_1.PremiumExercise)
], PremiumTestCase.prototype, "exercise", void 0);
exports.PremiumTestCase = PremiumTestCase = __decorate([
    (0, typeorm_1.Entity)('test_cases')
], PremiumTestCase);
//# sourceMappingURL=premium-test-case.entity.js.map