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
exports.UserSectionProgress = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const path_sections_entity_1 = require("./path-sections.entity");
const typeorm_2 = require("typeorm");
let UserSectionProgress = class UserSectionProgress {
};
exports.UserSectionProgress = UserSectionProgress;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserSectionProgress.prototype, "section_progress_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserSectionProgress.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserSectionProgress.prototype, "section_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserSectionProgress.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], UserSectionProgress.prototype, "completion_percentage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], UserSectionProgress.prototype, "is_completed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserSectionProgress.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.section_progresses, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserSectionProgress.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => path_sections_entity_1.PathSection, section => section.user_progresses, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'section_id' }),
    __metadata("design:type", path_sections_entity_1.PathSection)
], UserSectionProgress.prototype, "section", void 0);
exports.UserSectionProgress = UserSectionProgress = __decorate([
    (0, typeorm_1.Entity)('user_section_progress'),
    (0, typeorm_1.Index)(['user', 'section'])
], UserSectionProgress);
//# sourceMappingURL=user-section-progress.entity.js.map