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
exports.MentalHealthDashboardController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const mental_health_dashboard_service_1 = require("../services/mental-health-dashboard.service");
const emotion_summary_service_1 = require("../services/emotion-summary.service");
const Risk_profile_service_1 = require("../services/Risk-profile.service");
let MentalHealthDashboardController = class MentalHealthDashboardController {
    constructor(dashboardService, summaryService, riskProfileService) {
        this.dashboardService = dashboardService;
        this.summaryService = summaryService;
        this.riskProfileService = riskProfileService;
    }
    async getDashboard(userId) {
        try {
            const result = await this.dashboardService.getDashboardOverview(userId);
            if (result.historical && result.historical.length < 3) {
                return {
                    ...result,
                    dataQuality: 'low',
                    warning: 'Chưa đủ dữ liệu để phân tích chính xác. Cần ít nhất 3 sessions.',
                };
            }
            return {
                ...result,
                dataQuality: 'good',
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Không thể tải dashboard: ${error.message}`);
        }
    }
    async getPredictions(userId, days = 14) {
        try {
            const predictions = await this.dashboardService.getPredictions(userId, days);
            if (!predictions || predictions.length === 0) {
                return {
                    predictions: [],
                    canPredict: false,
                    message: 'Cần ít nhất 3 sessions trong 30 ngày qua để dự đoán',
                    suggestion: 'Hãy hoàn thành thêm sessions để hệ thống có thể phân tích',
                };
            }
            return {
                predictions,
                canPredict: true,
                dataQuality: predictions.length >= 10 ? 'high' : 'medium',
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Không thể tạo predictions: ${error.message}`);
        }
    }
    async getRealtimeMetrics(userId) {
        return this.dashboardService.getRealtimeMetrics(userId);
    }
    async getBenchmark(userId) {
        const result = await this.dashboardService.getBenchmarkComparison(userId);
        if (!result) {
            return {
                available: false,
                message: 'Chưa đủ dữ liệu hệ thống để so sánh (cần ít nhất 10 users)',
            };
        }
        return {
            available: true,
            ...result,
        };
    }
    async getWeeklyReport(userId) {
        try {
            return await this.summaryService.generateWeeklyReport(userId);
        }
        catch (error) {
            throw new common_1.BadRequestException(`Không thể tạo weekly report: ${error.message}`);
        }
    }
    async getBaselineComparison(userId) {
        try {
            const result = await this.riskProfileService.getBaselineComparison(userId);
            if (!result.hasBaseline) {
                return {
                    ...result,
                    suggestion: 'Hãy học đều đặn trong 2-3 tuần nữa để hệ thống tạo baseline cho bạn',
                };
            }
            return result;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Không thể so sánh baseline: ${error.message}`);
        }
    }
};
exports.MentalHealthDashboardController = MentalHealthDashboardController;
__decorate([
    (0, common_1.Get)('dashboard/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Dashboard overview' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('predictions/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Dự đoán risk 7-14 ngày tới' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getPredictions", null);
__decorate([
    (0, common_1.Get)('realtime/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Real-time metrics' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getRealtimeMetrics", null);
__decorate([
    (0, common_1.Get)('benchmark/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'So sánh với người dùng tương đồng' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getBenchmark", null);
__decorate([
    (0, common_1.Get)('weekly-report/:userId'),
    (0, swagger_1.ApiOperation)({ summary: '[TIER 2] Báo cáo tuần tự động' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getWeeklyReport", null);
__decorate([
    (0, common_1.Get)('baseline-comparison/:userId'),
    (0, swagger_1.ApiOperation)({ summary: '[TIER 2] So sánh với baseline cá nhân' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MentalHealthDashboardController.prototype, "getBaselineComparison", null);
exports.MentalHealthDashboardController = MentalHealthDashboardController = __decorate([
    (0, swagger_1.ApiTags)('Mental Health Dashboard'),
    (0, common_1.Controller)('api/mental-health'),
    __metadata("design:paramtypes", [mental_health_dashboard_service_1.MentalHealthDashboardService,
        emotion_summary_service_1.EmotionSummaryService,
        Risk_profile_service_1.RiskProfileService])
], MentalHealthDashboardController);
//# sourceMappingURL=mental-health-dashboard.controller.js.map