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
exports.UserBadge = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const badges_entity_1 = require("./badges.entity");
const typeorm_2 = require("typeorm");
let UserBadge = class UserBadge {
};
exports.UserBadge = UserBadge;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserBadge.prototype, "user_badge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserBadge.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserBadge.prototype, "badge_id", void 0);
__decorate([
    (0, typeorm_2.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserBadge.prototype, "earned_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.badges, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], UserBadge.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => badges_entity_1.Badge, badge => badge.user_badges, { onDelete: 'CASCADE' }),
    __metadata("design:type", badges_entity_1.Badge)
], UserBadge.prototype, "badge", void 0);
exports.UserBadge = UserBadge = __decorate([
    (0, typeorm_1.Entity)('user_badges'),
    (0, typeorm_1.Index)(['user', 'earned_at'])
], UserBadge);
//# sourceMappingURL=user-badges.entity.js.map