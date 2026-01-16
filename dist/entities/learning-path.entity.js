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
exports.LearningPath = void 0;
const typeorm_1 = require("typeorm");
const path_sections_entity_1 = require("./path-sections.entity");
const user_path_progress_entity_1 = require("./user-path-progress.entity");
const course_ratings_entity_1 = require("./course-ratings.entity");
const user_entity_1 = require("./user.entity");
let LearningPath = class LearningPath {
};
exports.LearningPath = LearningPath;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], LearningPath.prototype, "path_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], LearningPath.prototype, "path_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], LearningPath.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['beginner', 'intermediate', 'advanced'] }),
    __metadata("design:type", String)
], LearningPath.prototype, "difficulty_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], LearningPath.prototype, "estimated_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], LearningPath.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], LearningPath.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true, comment: 'URL hình ảnh khóa học' }),
    __metadata("design:type", String)
], LearningPath.prototype, "image_url", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], LearningPath.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], LearningPath.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => path_sections_entity_1.PathSection, section => section.path),
    __metadata("design:type", Array)
], LearningPath.prototype, "sections", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_path_progress_entity_1.UserPathProgress, progress => progress.path),
    __metadata("design:type", Array)
], LearningPath.prototype, "user_progresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => course_ratings_entity_1.CourseRating, rating => rating.path),
    __metadata("design:type", Array)
], LearningPath.prototype, "ratings", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_entity_1.User, user => user.learningPath),
    __metadata("design:type", Array)
], LearningPath.prototype, "users", void 0);
exports.LearningPath = LearningPath = __decorate([
    (0, typeorm_1.Entity)('learning_paths')
], LearningPath);
//# sourceMappingURL=learning-path.entity.js.map