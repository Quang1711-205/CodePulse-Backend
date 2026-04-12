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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatisticsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
const statistics_service_1 = require("./statistics.service");
let StatisticsController = class StatisticsController {
    constructor(statisticsService) {
        this.statisticsService = statisticsService;
    }
    getLearningStats(req) {
        const userId = req.user.userId;
        return this.statisticsService.getLearningStats(userId);
    }
    getTimeStats(req) {
        const userId = req.user.userId;
        return this.statisticsService.getTimeStats(userId);
    }
    getActivityStats(req) {
        const userId = req.user.userId;
        return this.statisticsService.getActivityStats(userId);
    }
    getPerformanceStats(req) {
        const userId = req.user.userId;
        return this.statisticsService.getPerformanceStats(userId);
    }
    getComparisonStats(req) {
        const userId = req.user.userId;
        return this.statisticsService.getComparisonStats(userId);
    }
    getWeeklyActivity(req) {
        const userId = req.user.userId;
        return this.statisticsService.getWeeklyActivity(userId);
    }
    getMonthlyProgress(req, month, year) {
        const userId = req.user.userId;
        return this.statisticsService.getMonthlyProgress(userId, month ? parseInt(month, 10) : undefined, year ? parseInt(year, 10) : undefined);
    }
};
exports.StatisticsController = StatisticsController;
__decorate([
    (0, common_1.Get)('learning'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getLearningStats", null);
__decorate([
    (0, common_1.Get)('time'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getTimeStats", null);
__decorate([
    (0, common_1.Get)('activity'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getActivityStats", null);
__decorate([
    (0, common_1.Get)('performance'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getPerformanceStats", null);
__decorate([
    (0, common_1.Get)('comparison'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getComparisonStats", null);
__decorate([
    (0, common_1.Get)('weekly'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getWeeklyActivity", null);
__decorate([
    (0, common_1.Get)('monthly'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getMonthlyProgress", null);
exports.StatisticsController = StatisticsController = __decorate([
    (0, common_1.Controller)('statistics'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [statistics_service_1.StatisticsService])
], StatisticsController);
//# sourceMappingURL=statistics.controller.js.map