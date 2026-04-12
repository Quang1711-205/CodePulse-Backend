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
exports.OnboardingQuestion = void 0;
const typeorm_1 = require("typeorm");
const course_entity_1 = require("../../course_premium/entities/course.entity");
const onboarding_option_entity_1 = require("./onboarding-option.entity");
let OnboardingQuestion = class OnboardingQuestion {
};
exports.OnboardingQuestion = OnboardingQuestion;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], OnboardingQuestion.prototype, "question_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], OnboardingQuestion.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 300 }),
    __metadata("design:type", String)
], OnboardingQuestion.prototype, "question_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200, nullable: true }),
    __metadata("design:type", String)
], OnboardingQuestion.prototype, "hint_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['single', 'multi'], default: 'single' }),
    __metadata("design:type", String)
], OnboardingQuestion.prototype, "answer_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], OnboardingQuestion.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', default: 1 }),
    __metadata("design:type", Number)
], OnboardingQuestion.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], OnboardingQuestion.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['preference', 'knowledge'],
        default: 'preference',
    }),
    __metadata("design:type", String)
], OnboardingQuestion.prototype, "question_group", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], OnboardingQuestion.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => onboarding_option_entity_1.OnboardingOption, (opt) => opt.question, { eager: true }),
    __metadata("design:type", Array)
], OnboardingQuestion.prototype, "options", void 0);
exports.OnboardingQuestion = OnboardingQuestion = __decorate([
    (0, typeorm_1.Entity)({ name: 'onboarding_questions' })
], OnboardingQuestion);
//# sourceMappingURL=onboarding-question.entity.js.map