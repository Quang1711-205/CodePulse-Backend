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
const common_2 = require("@nestjs/common");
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
    async getSubmissionTrends(days) {
        return this.statisticsService.getSubmissionTrends(days);
    }
    async getEmotionDistribution(startDate, endDate) {
        return this.statisticsService.getEmotionDistribution(startDate, endDate);
    }
    async getRecentActivities(limit) {
        return this.statisticsService.getRecentActivities(limit);
    }
    async getTopUsersByXP(limit) {
        return this.statisticsService.getTopUsersByXP(limit);
    }
    async getSubmissionsByDifficulty() {
        return this.statisticsService.getSubmissionsByDifficulty();
    }
    async getTokenUsageTrends(days) {
        return this.statisticsService.getTokenUsageTrends(days);
    }
    async getContextQualityStats(days) {
        return this.statisticsService.getContextQualityStats(days);
    }
    async getLanguageStats(days) {
        return this.statisticsService.getLanguageStats(days);
    }
    async getKnowledgeBaseStats() {
        return this.statisticsService.getKnowledgeBaseStats();
    }
    async getAIDashboardStats(days) {
        return this.statisticsService.getAIDashboardStats(days);
    }
    async getUserGrowth(period = 'weekly') {
        return this.statisticsService.getUserStatistics(period);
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
__decorate([
    (0, common_1.Get)('submission-trends'),
    __param(0, (0, common_1.Query)('days', new common_2.DefaultValuePipe(30), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getSubmissionTrends", null);
__decorate([
    (0, common_1.Get)('emotion-distribution'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getEmotionDistribution", null);
__decorate([
    (0, common_1.Get)('recent-activities'),
    __param(0, (0, common_1.Query)('limit', new common_2.DefaultValuePipe(20), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getRecentActivities", null);
__decorate([
    (0, common_1.Get)('top-users'),
    __param(0, (0, common_1.Query)('limit', new common_2.DefaultValuePipe(10), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getTopUsersByXP", null);
__decorate([
    (0, common_1.Get)('submissions-by-difficulty'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getSubmissionsByDifficulty", null);
__decorate([
    (0, common_1.Get)('token-trends'),
    __param(0, (0, common_1.Query)('days', new common_2.DefaultValuePipe(30), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getTokenUsageTrends", null);
__decorate([
    (0, common_1.Get)('context-quality'),
    __param(0, (0, common_1.Query)('days', new common_2.DefaultValuePipe(30), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getContextQualityStats", null);
__decorate([
    (0, common_1.Get)('language-stats'),
    __param(0, (0, common_1.Query)('days', new common_2.DefaultValuePipe(30), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getLanguageStats", null);
__decorate([
    (0, common_1.Get)('knowledge-stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getKnowledgeBaseStats", null);
__decorate([
    (0, common_1.Get)('ai-dashboard'),
    __param(0, (0, common_1.Query)('days', new common_2.DefaultValuePipe(30), common_2.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getAIDashboardStats", null);
__decorate([
    (0, common_1.Get)('user-growth'),
    __param(0, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminStatisticsController.prototype, "getUserGrowth", null);
exports.AdminStatisticsController = AdminStatisticsController = __decorate([
    (0, common_1.Controller)('/admin/statistics'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_statistics_service_1.AdminStatisticsService])
], AdminStatisticsController);
//# sourceMappingURL=admin-statistics.controller.js.map