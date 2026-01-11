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
exports.CourseRating = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const learning_path_entity_1 = require("./learning-path.entity");
const typeorm_2 = require("typeorm");
const typeorm_3 = require("typeorm");
let CourseRating = class CourseRating {
};
exports.CourseRating = CourseRating;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], CourseRating.prototype, "rating_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], CourseRating.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], CourseRating.prototype, "path_id", void 0);
__decorate([
    (0, typeorm_2.Check)(`rating >= 1 AND rating <= 5`),
    (0, typeorm_1.Column)({ type: 'decimal', precision: 2, scale: 1 }),
    __metadata("design:type", Number)
], CourseRating.prototype, "rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], CourseRating.prototype, "review_text", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], CourseRating.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], CourseRating.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.ratings, { onDelete: 'CASCADE' }),
    (0, typeorm_3.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], CourseRating.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => learning_path_entity_1.LearningPath, path => path.ratings, { onDelete: 'CASCADE' }),
    (0, typeorm_3.JoinColumn)({ name: 'path_id' }),
    __metadata("design:type", learning_path_entity_1.LearningPath)
], CourseRating.prototype, "path", void 0);
exports.CourseRating = CourseRating = __decorate([
    (0, typeorm_1.Entity)('course_ratings'),
    (0, typeorm_1.Index)(['path', 'rating'])
], CourseRating);
//# sourceMappingURL=course-ratings.entity.js.map