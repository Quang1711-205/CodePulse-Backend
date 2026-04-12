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
exports.AdminKnowledgeBaseController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
const admin_guard_1 = require("../guards/admin.guard");
const admin_knowledge_base_service_1 = require("../services/admin-knowledge-base.service");
let AdminKnowledgeBaseController = class AdminKnowledgeBaseController {
    constructor(knowledgeService) {
        this.knowledgeService = knowledgeService;
    }
    async getKnowledgeStats() {
        return this.knowledgeService.getKnowledgeStats();
    }
    async getTopKnowledge(limit) {
        return this.knowledgeService.getTopKnowledge(limit);
    }
    async getAllKnowledge(page, limit, category, language, difficulty, sourceType, isActive, search) {
        return this.knowledgeService.getAllKnowledge(page, limit, {
            category,
            language,
            difficulty,
            sourceType,
            isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
            search,
        });
    }
    async getKnowledgeById(id) {
        return this.knowledgeService.getKnowledgeById(id);
    }
    async createKnowledge(body) {
        return this.knowledgeService.createKnowledge({
            questionKeywords: body.questionKeywords,
            answerContent: body.answerContent,
            category: body.category,
            programmingLanguage: body.programmingLanguage,
            tags: body.tags,
            sourceType: body.sourceType,
            difficultyLevel: body.difficultyLevel,
            isActive: body.isActive,
        });
    }
    async syncFromLessons() {
        return this.knowledgeService.syncFromLessons();
    }
    async syncFromExercises() {
        return this.knowledgeService.syncFromExercises();
    }
    async testKnowledge(id, question) {
        return this.knowledgeService.testKnowledge(id, question);
    }
    async rateKnowledge(id, isPositive) {
        return this.knowledgeService.rateKnowledge(id, isPositive);
    }
    async updateKnowledge(id, body) {
        return this.knowledgeService.updateKnowledge(id, {
            questionKeywords: body.questionKeywords,
            answerContent: body.answerContent,
            category: body.category,
            programmingLanguage: body.programmingLanguage,
            tags: body.tags,
            sourceType: body.sourceType,
            difficultyLevel: body.difficultyLevel,
            isActive: body.isActive,
        });
    }
    async deleteKnowledge(id) {
        return this.knowledgeService.deleteKnowledge(id);
    }
};
exports.AdminKnowledgeBaseController = AdminKnowledgeBaseController;
__decorate([
    (0, common_1.Get)('stats/overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "getKnowledgeStats", null);
__decorate([
    (0, common_1.Get)('stats/top'),
    __param(0, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "getTopKnowledge", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('category')),
    __param(3, (0, common_1.Query)('language')),
    __param(4, (0, common_1.Query)('difficulty')),
    __param(5, (0, common_1.Query)('sourceType')),
    __param(6, (0, common_1.Query)('isActive')),
    __param(7, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "getAllKnowledge", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "getKnowledgeById", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "createKnowledge", null);
__decorate([
    (0, common_1.Post)('sync/lessons'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "syncFromLessons", null);
__decorate([
    (0, common_1.Post)('sync/exercises'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "syncFromExercises", null);
__decorate([
    (0, common_1.Post)(':id/test'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('question')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "testKnowledge", null);
__decorate([
    (0, common_1.Post)(':id/rate'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('isPositive')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Boolean]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "rateKnowledge", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "updateKnowledge", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminKnowledgeBaseController.prototype, "deleteKnowledge", null);
exports.AdminKnowledgeBaseController = AdminKnowledgeBaseController = __decorate([
    (0, common_1.Controller)('/admin/ai/knowledge'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_knowledge_base_service_1.AdminKnowledgeBaseService])
], AdminKnowledgeBaseController);
//# sourceMappingURL=admin-knowledge-base.controller.js.map