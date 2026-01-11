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
exports.CommentLike = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const exercise_comments_entity_1 = require("./exercise-comments.entity");
let CommentLike = class CommentLike {
};
exports.CommentLike = CommentLike;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], CommentLike.prototype, "like_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], CommentLike.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], CommentLike.prototype, "comment_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], CommentLike.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.comment_likes, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], CommentLike.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => exercise_comments_entity_1.ExerciseComment, comment => comment.likes, { onDelete: 'CASCADE' }),
    __metadata("design:type", exercise_comments_entity_1.ExerciseComment)
], CommentLike.prototype, "comment", void 0);
exports.CommentLike = CommentLike = __decorate([
    (0, typeorm_1.Entity)('comment_likes')
], CommentLike);
//# sourceMappingURL=comment-likes.entity.js.map