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
exports.WeeklyLeaderboard = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
let WeeklyLeaderboard = class WeeklyLeaderboard {
};
exports.WeeklyLeaderboard = WeeklyLeaderboard;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], WeeklyLeaderboard.prototype, "weekly_rank_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], WeeklyLeaderboard.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], WeeklyLeaderboard.prototype, "week_start_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], WeeklyLeaderboard.prototype, "week_end_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WeeklyLeaderboard.prototype, "weekly_xp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WeeklyLeaderboard.prototype, "rank_position", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], WeeklyLeaderboard.prototype, "last_updated", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.weekly_leaderboards, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], WeeklyLeaderboard.prototype, "user", void 0);
exports.WeeklyLeaderboard = WeeklyLeaderboard = __decorate([
    (0, typeorm_1.Entity)('weekly_leaderboard'),
    (0, typeorm_1.Index)('idx_week_start_xp', ['week_start_date', 'weekly_xp'])
], WeeklyLeaderboard);
//# sourceMappingURL=weekly-leaderboard.entity.js.map