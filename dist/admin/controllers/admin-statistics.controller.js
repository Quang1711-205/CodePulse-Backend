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
exports.AdminStatisticsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
const admin_guard_1 = require("../guards/admin.guard");
const admin_statistics_service_1 = require("../services/admin-statistics.service");
let AdminStatisticsController = class AdminStatisticsController {
    constructor(statisticsService) {
        this.statisticsService = statisticsService;
    }
    async getOverview() {
        return this.statisticsService.getOverviewStatistics();
    }
    async getUserStatistics(period = 'weekly') {
        return this.statisticsService.getUserStatistics(period);
    }
    async getLearningStatistics() {
        return this.statisticsService.getLearningStatistics();
    }
    async getRevenueStatistics(startDate, endDate) {
        return this.statisticsService.getRevenueStatistics(startDate, endDate);
    }
    async getEngagementMetrics() {
        return this.statisticsService.getEngagementMetrics();
    }
};
exports.AdminStatisticsController = AdminStatisticsController;
__decorate([
    (0, common_1.Get)('overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getUserStatistics", null);
__decorate([
    (0, common_1.Get)('learning'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getLearningStatistics", null);
__decorate([
    (0, common_1.Get)('revenue'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getRevenueStatistics", null);
__decorate([
    (0, common_1.Get)('engagement'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getEngagementMetrics", null);
exports.AdminStatisticsController = AdminStatisticsController = __decorate([
    (0, common_1.Controller)('/admin/statistics'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_statistics_service_1.AdminStatisticsService])
], AdminStatisticsController);
//# sourceMappingURL=admin-statistics.controller.js.map