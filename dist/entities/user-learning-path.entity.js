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
exports.UserLearningPath = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const learning_path_entity_1 = require("./learning-path.entity");
let UserLearningPath = class UserLearningPath {
};
exports.UserLearningPath = UserLearningPath;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserLearningPath.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', unique: true }),
    __metadata("design:type", Number)
], UserLearningPath.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'path_id' }),
    __metadata("design:type", Number)
], UserLearningPath.prototype, "pathId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'assigned_at' }),
    __metadata("design:type", Date)
], UserLearningPath.prototype, "assignedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => user_entity_1.User, user => user.learningPath, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserLearningPath.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => learning_path_entity_1.LearningPath, path => path.users),
    (0, typeorm_1.JoinColumn)({ name: 'path_id' }),
    __metadata("design:type", learning_path_entity_1.LearningPath)
], UserLearningPath.prototype, "path", void 0);
exports.UserLearningPath = UserLearningPath = __decorate([
    (0, typeorm_1.Entity)('user_learning_paths')
], UserLearningPath);
//# sourceMappingURL=user-learning-path.entity.js.map