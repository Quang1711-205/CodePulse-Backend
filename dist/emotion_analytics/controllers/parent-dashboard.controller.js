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
exports.ParentDashboardController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const parent_dashboard_service_1 = require("../services/parent-dashboard.service");
let ParentDashboardController = class ParentDashboardController {
    constructor(parentDashboardService) {
        this.parentDashboardService = parentDashboardService;
    }
    async getOverview(userId) {
        return this.parentDashboardService.getParentOverview(userId);
    }
    async getTrends(userId, period = 'week') {
        return this.parentDashboardService.getParentTrends(userId, period);
    }
    async getAlerts(userId) {
        return this.parentDashboardService.getParentAlerts(userId);
    }
    async getSuggestions(userId) {
        return this.parentDashboardService.getParentSuggestions(userId);
    }
    async getWeeklyReport(userId) {
        return this.parentDashboardService.getWeeklyReport(userId);
    }
};
exports.ParentDashboardController = ParentDashboardController;
__decorate([
    (0, common_1.Get)(':userId/overview'),
    (0, swagger_1.ApiOperation)({
        summary: '[PARENT] Tổng quan sức khỏe tinh thần con (Tầng 1)',
        description: 'Trạng thái tổng quát: Ổn định / Cần chú ý / Nên nghỉ ngơi'
    }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ParentDashboardController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)(':userId/trends'),
    (0, swagger_1.ApiOperation)({
        summary: '[PARENT] Xu hướng học tập (Tầng 2)',
        description: 'Biểu đồ tuần/tháng với 3 chỉ số tối giản'
    }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ParentDashboardController.prototype, "getTrends", null);
__decorate([
    (0, common_1.Get)(':userId/alerts'),
    (0, swagger_1.ApiOperation)({
        summary: '[PARENT] Cảnh báo sớm (Tầng 3)',
        description: 'Chỉ hiển thị khi pattern kéo dài ≥7 ngày'
    }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ParentDashboardController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Get)(':userId/suggestions'),
    (0, swagger_1.ApiOperation)({
        summary: '[PARENT] Gợi ý hành động tích cực (Tầng 4)',
        description: 'Hành động cụ thể phụ huynh có thể làm'
    }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ParentDashboardController.prototype, "getSuggestions", null);
__decorate([
    (0, common_1.Get)(':userId/weekly-report'),
    (0, swagger_1.ApiOperation)({
        summary: '[PARENT] Báo cáo tuần',
        description: 'Tóm tắt nhân văn về tuần học của con'
    }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ParentDashboardController.prototype, "getWeeklyReport", null);
exports.ParentDashboardController = ParentDashboardController = __decorate([
    (0, swagger_1.ApiTags)('Parent Mental Health Dashboard'),
    (0, common_1.Controller)('api/parent/mental-health'),
    __metadata("design:paramtypes", [parent_dashboard_service_1.ParentDashboardService])
], ParentDashboardController);
//# sourceMappingURL=parent-dashboard.controller.js.map