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
exports.ExerciseComment = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_entity_1 = require("./exercise.entity");
const challenges_entity_1 = require("./challenges.entity");
const comment_likes_entity_1 = require("./comment-likes.entity");
let ExerciseComment = class ExerciseComment {
};
exports.ExerciseComment = ExerciseComment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "comment_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "challenge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ExerciseComment.prototype, "comment_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ExerciseComment.prototype, "code_snippet", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, nullable: true }),
    __metadata("design:type", String)
], ExerciseComment.prototype, "github_link", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "parent_comment_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ExerciseComment.prototype, "likes_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExerciseComment.prototype, "is_flagged", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ExerciseComment.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], ExerciseComment.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.comments, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], ExerciseComment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_entity_1.Exercise, exercise => exercise.comments, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_entity_1.Exercise)
], ExerciseComment.prototype, "exercise", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => challenges_entity_1.Challenge, challenge => challenge.comments, { onDelete: 'CASCADE' }),
    __metadata("design:type", challenges_entity_1.Challenge)
], ExerciseComment.prototype, "challenge", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ExerciseComment, comment => comment.parent_comment, { onDelete: 'CASCADE' }),
    __metadata("design:type", ExerciseComment)
], ExerciseComment.prototype, "parent_comment", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ExerciseComment, comment => comment.parent_comment),
    __metadata("design:type", Array)
], ExerciseComment.prototype, "replies", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => comment_likes_entity_1.CommentLike, like => like.comment),
    __metadata("design:type", Array)
], ExerciseComment.prototype, "likes", void 0);
exports.ExerciseComment = ExerciseComment = __decorate([
    (0, typeorm_1.Entity)('exercise_comments'),
    (0, typeorm_1.Index)(['exercise', 'created_at']),
    (0, typeorm_1.Index)(['challenge', 'created_at']),
    (0, typeorm_1.Index)(['user'])
], ExerciseComment);
//# sourceMappingURL=exercise-comments.entity.js.map