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
exports.OnboardingOption = void 0;
const typeorm_1 = require("typeorm");
const onboarding_question_entity_1 = require("./onboarding-question.entity");
let OnboardingOption = class OnboardingOption {
};
exports.OnboardingOption = OnboardingOption;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], OnboardingOption.prototype, "option_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], OnboardingOption.prototype, "question_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], OnboardingOption.prototype, "option_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 10, nullable: true }),
    __metadata("design:type", String)
], OnboardingOption.prototype, "emoji", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200, nullable: true }),
    __metadata("design:type", String)
], OnboardingOption.prototype, "topic_tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50, nullable: true }),
    __metadata("design:type", String)
], OnboardingOption.prototype, "value_key", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], OnboardingOption.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['skip', 'focus', 'normal'],
        nullable: true,
        default: null,
    }),
    __metadata("design:type", String)
], OnboardingOption.prototype, "roadmap_action", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => onboarding_question_entity_1.OnboardingQuestion, (q) => q.options),
    (0, typeorm_1.JoinColumn)({ name: 'question_id' }),
    __metadata("design:type", onboarding_question_entity_1.OnboardingQuestion)
], OnboardingOption.prototype, "question", void 0);
exports.OnboardingOption = OnboardingOption = __decorate([
    (0, typeorm_1.Entity)({ name: 'onboarding_options' })
], OnboardingOption);
//# sourceMappingURL=onboarding-option.entity.js.map