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
exports.UserChallenge = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const challenges_entity_1 = require("./challenges.entity");
const typeorm_2 = require("typeorm");
let UserChallenge = class UserChallenge {
};
exports.UserChallenge = UserChallenge;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserChallenge.prototype, "user_challenge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserChallenge.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], UserChallenge.prototype, "challenge_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserChallenge.prototype, "progress_value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['not_started', 'in_progress', 'completed', 'failed'], default: 'not_started' }),
    __metadata("design:type", String)
], UserChallenge.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], UserChallenge.prototype, "is_completed", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserChallenge.prototype, "started_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserChallenge.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserChallenge.prototype, "failed_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.challenges, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserChallenge.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => challenges_entity_1.Challenge, challenge => challenge.user_challenges, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'challenge_id' }),
    __metadata("design:type", challenges_entity_1.Challenge)
], UserChallenge.prototype, "challenge", void 0);
exports.UserChallenge = UserChallenge = __decorate([
    (0, typeorm_1.Entity)('user_challenges'),
    (0, typeorm_1.Index)(['user', 'status', 'is_completed'])
], UserChallenge);
//# sourceMappingURL=user-challenges.entity.js.map