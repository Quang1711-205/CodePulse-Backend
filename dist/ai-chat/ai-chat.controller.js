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
exports.AiChatAdminController = exports.AiChatController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_auth_guards_1 = require("../guards/jwt-auth.guards");
const ai_chat_service_1 = require("./ai-chat.service");
const ask_ai_dto_1 = require("./dto/ask-ai.dto");
let AiChatController = class AiChatController {
    constructor(aiChatService) {
        this.aiChatService = aiChatService;
    }
    async askAI(dto, files, req) {
        const userId = req.user.id;
        const allFiles = [];
        if (files?.image)
            allFiles.push(...files.image);
        if (files?.file)
            allFiles.push(...files.file);
        return await this.aiChatService.askAI(dto, userId, allFiles);
    }
    async getHistory(sessionId, limit = 50, req) {
        const userId = req.user.id;
        const history = await this.aiChatService.getUserHistory(userId, sessionId, limit);
        return {
            success: true,
            history,
        };
    }
    async getSessions(req) {
        const userId = req.user.id;
        const sessions = await this.aiChatService.getUserSessions(userId);
        return {
            success: true,
            sessions,
        };
    }
    async getTokenStats(days = 30, req) {
        const userId = req.user.id;
        const stats = await this.aiChatService.getUserTokenStats(userId, days);
        return {
            success: true,
            stats,
        };
    }
    async getSummary(req) {
        const userId = req.user.id;
        const summary = await this.aiChatService.getUserSummary(userId);
        return {
            success: true,
            summary,
        };
    }
};
exports.AiChatController = AiChatController;
__decorate([
    (0, common_1.Post)('ask'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'image', maxCount: 1 },
        { name: 'file', maxCount: 1 },
    ])),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ask_ai_dto_1.AskAIDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AiChatController.prototype, "askAI", null);
__decorate([
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Query)('session_id')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object]),
    __metadata("design:returntype", Promise)
], AiChatController.prototype, "getHistory", null);
__decorate([
    (0, common_1.Get)('sessions'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiChatController.prototype, "getSessions", null);
__decorate([
    (0, common_1.Get)('stats/tokens'),
    __param(0, (0, common_1.Query)('days')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AiChatController.prototype, "getTokenStats", null);
__decorate([
    (0, common_1.Get)('stats/summary'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiChatController.prototype, "getSummary", null);
exports.AiChatController = AiChatController = __decorate([
    (0, common_1.Controller)('ai-chat'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [ai_chat_service_1.AiChatService])
], AiChatController);
let AiChatAdminController = class AiChatAdminController {
    constructor(aiChatService) {
        this.aiChatService = aiChatService;
    }
    async getSystemStats(startDate, endDate) {
        const stats = await this.aiChatService.getSystemStats({
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        return {
            success: true,
            stats,
        };
    }
    async getTopUsers(limit = 10, days = 30) {
        const topUsers = await this.aiChatService.getTopUsers(limit, days);
        return {
            success: true,
            top_users: topUsers,
        };
    }
    async getAllHistory(page = 1, limit = 50, userId) {
        const history = await this.aiChatService.getAllHistory({
            page,
            limit,
            userId,
        });
        return {
            success: true,
            ...history,
        };
    }
    async getUserStats(days = 30, page = 1, limit = 50, sortBy = 'total_tokens', order = 'DESC') {
        const stats = await this.aiChatService.getUsersDetailedStats({
            days,
            page,
            limit,
            sortBy,
            order,
        });
        return {
            success: true,
            ...stats,
        };
    }
};
exports.AiChatAdminController = AiChatAdminController;
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Query)('start_date')),
    __param(1, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AiChatAdminController.prototype, "getSystemStats", null);
__decorate([
    (0, common_1.Get)('users/top'),
    __param(0, (0, common_1.Query)('limit')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], AiChatAdminController.prototype, "getTopUsers", null);
__decorate([
    (0, common_1.Get)('history/all'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('user_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", Promise)
], AiChatAdminController.prototype, "getAllHistory", null);
__decorate([
    (0, common_1.Get)('users/stats'),
    __param(0, (0, common_1.Query)('days')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('sort_by')),
    __param(4, (0, common_1.Query)('order')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number, String, String]),
    __metadata("design:returntype", Promise)
], AiChatAdminController.prototype, "getUserStats", null);
exports.AiChatAdminController = AiChatAdminController = __decorate([
    (0, common_1.Controller)('admin/ai-chat'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [ai_chat_service_1.AiChatService])
], AiChatAdminController);
//# sourceMappingURL=ai-chat.controller.js.map