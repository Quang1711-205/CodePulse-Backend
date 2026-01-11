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
exports.CommonMistake = void 0;
const typeorm_1 = require("typeorm");
const exercise_entity_1 = require("./exercise.entity");
const hint_usage_entity_1 = require("./hint-usage.entity");
const typeorm_2 = require("typeorm");
let CommonMistake = class CommonMistake {
};
exports.CommonMistake = CommonMistake;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], CommonMistake.prototype, "mistake_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], CommonMistake.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], CommonMistake.prototype, "mistake_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], CommonMistake.prototype, "correction_hint", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], CommonMistake.prototype, "example_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], CommonMistake.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.common_mistakes, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], CommonMistake.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_2.OneToMany)(() => hint_usage_entity_1.HintUsage, usage => usage.mistake),
    __metadata("design:type", Array)
], CommonMistake.prototype, "hint_usages", void 0);
exports.CommonMistake = CommonMistake = __decorate([
    (0, typeorm_1.Entity)('common_mistakes'),
    (0, typeorm_1.Index)(['exercise'])
], CommonMistake);
//# sourceMappingURL=common-mistakes.entity.js.map