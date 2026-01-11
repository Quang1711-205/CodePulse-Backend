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
exports.EmotionAnalyticsController = exports.ProcessKeystrokeDto = exports.IngestSnapshotDto = exports.StartSessionDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emotion_analytics_service_1 = require("../services/emotion-analytics.service");
const emotion_ai_service_1 = require("../services/emotion-ai.service");
class StartSessionDto {
}
exports.StartSessionDto = StartSessionDto;
class IngestSnapshotDto {
}
exports.IngestSnapshotDto = IngestSnapshotDto;
class ProcessKeystrokeDto {
}
exports.ProcessKeystrokeDto = ProcessKeystrokeDto;
let EmotionAnalyticsController = class EmotionAnalyticsController {
    constructor(analyticsService, aiService) {
        this.analyticsService = analyticsService;
        this.aiService = aiService;
    }
    async startSession(dto) {
        return this.analyticsService.startSession(dto);
    }
    async ingestSnapshot(dto) {
        return this.analyticsService.ingestSnapshot(dto.sessionId, dto.aiResult, dto.bufferSize);
    }
    async ingestSnapshotBatch(dto) {
        return this.analyticsService.ingestSnapshotBatch(dto.sessionId, dto.aiResults);
    }
    async processKeystroke(dto) {
        return this.analyticsService.processKeystroke(dto);
    }
    async endSession(sessionId) {
        return this.analyticsService.endSessionAndSummarize(sessionId);
    }
    async abandonSession(sessionId) {
        return this.analyticsService.abandonSession(sessionId);
    }
    async getSessionDetail(sessionId) {
        return this.analyticsService.getSessionDetail(sessionId);
    }
    async getUserDashboard(userId, timeRange) {
        return this.analyticsService.getUserDashboardStats(userId, timeRange || 'week');
    }
    async healthCheck() {
        return this.analyticsService.healthCheck();
    }
    async testAiPrediction(keystrokes) {
        return this.aiService.predictFromKeystrokes(keystrokes);
    }
    async resetAiBuffer() {
        await this.aiService.resetBuffer();
        return { success: true, message: 'AI buffer reset' };
    }
    async getSessionSnapshots(sessionId, limit, offset) {
        return this.analyticsService.getSessionSnapshots(sessionId, {
            limit: limit ? Number(limit) : 100,
            offset: offset ? Number(offset) : 0,
        });
    }
};
exports.EmotionAnalyticsController = EmotionAnalyticsController;
__decorate([
    (0, common_1.Post)('sessions/start'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Bắt đầu phiên làm bài với emotion tracking' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Session created' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [StartSessionDto]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "startSession", null);
__decorate([
    (0, common_1.Post)('snapshots/ingest'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Lưu kết quả phân tích AI vào snapshot' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [IngestSnapshotDto]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "ingestSnapshot", null);
__decorate([
    (0, common_1.Post)('snapshots/ingest-batch'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Lưu nhiều snapshots cùng lúc (batch)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "ingestSnapshotBatch", null);
__decorate([
    (0, common_1.Post)('keystrokes/process'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Xử lý keystroke và tự động lưu snapshot' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProcessKeystrokeDto]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "processKeystroke", null);
__decorate([
    (0, common_1.Post)('sessions/:sessionId/end'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Kết thúc phiên và tạo summary' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "endSession", null);
__decorate([
    (0, common_1.Post)('sessions/:sessionId/abandon'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu session bị bỏ dở' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "abandonSession", null);
__decorate([
    (0, common_1.Get)('sessions/:sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết session với summary' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "getSessionDetail", null);
__decorate([
    (0, common_1.Get)('users/:userId/dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy stats tổng hợp của user' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('timeRange')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "getUserDashboard", null);
__decorate([
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({ summary: 'Kiểm tra health của service và AI' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "healthCheck", null);
__decorate([
    (0, common_1.Post)('ai/predict-keystrokes'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: '[TEST] Gọi trực tiếp AI prediction' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "testAiPrediction", null);
__decorate([
    (0, common_1.Post)('ai/reset-buffer'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: '[TEST] Reset AI buffer' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "resetAiBuffer", null);
__decorate([
    (0, common_1.Get)('sessions/:sessionId/snapshots'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách snapshots của session' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], EmotionAnalyticsController.prototype, "getSessionSnapshots", null);
exports.EmotionAnalyticsController = EmotionAnalyticsController = __decorate([
    (0, swagger_1.ApiTags)('Emotion Analytics'),
    (0, common_1.Controller)('emotion-analytics'),
    __metadata("design:paramtypes", [emotion_analytics_service_1.EmotionAnalyticsService,
        emotion_ai_service_1.EmotionAiService])
], EmotionAnalyticsController);
//# sourceMappingURL=emotion-analytics.controller.js.map