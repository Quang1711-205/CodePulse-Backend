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
exports.AdminLessonsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guards_1 = require("../../guards/jwt-auth.guards");
const admin_guard_1 = require("../guards/admin.guard");
const admin_lessons_service_1 = require("../services/admin-lessons.service");
let AdminLessonsController = class AdminLessonsController {
    constructor(lessonsService) {
        this.lessonsService = lessonsService;
    }
    async createLesson(body) {
        return this.lessonsService.createLesson(body);
    }
    async getAllLessons(sectionId, page, limit) {
        return this.lessonsService.getAllLessons(sectionId, page, limit);
    }
    async getLessonById(id) {
        return this.lessonsService.getLessonById(id);
    }
    async getLessonsBySection(sectionId) {
        return this.lessonsService.getLessonsBySection(sectionId);
    }
    async searchLessons(keyword, limit) {
        return this.lessonsService.searchLessons(keyword, limit);
    }
    async updateLesson(id, body) {
        return this.lessonsService.updateLesson(id, body);
    }
    async deleteLesson(id) {
        return this.lessonsService.deleteLesson(id);
    }
    async updateLessonOrder(id, order) {
        return this.lessonsService.updateLessonOrder(id, order);
    }
};
exports.AdminLessonsController = AdminLessonsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "createLesson", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('sectionId', new common_1.DefaultValuePipe(undefined), new common_1.ParseIntPipe({ optional: true }))),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(50), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "getAllLessons", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "getLessonById", null);
__decorate([
    (0, common_1.Get)('by-section/:sectionId'),
    __param(0, (0, common_1.Param)('sectionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "getLessonsBySection", null);
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('keyword')),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "searchLessons", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "updateLesson", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "deleteLesson", null);
__decorate([
    (0, common_1.Put)(':id/order'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('order', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], AdminLessonsController.prototype, "updateLessonOrder", null);
exports.AdminLessonsController = AdminLessonsController = __decorate([
    (0, common_1.Controller)('/admin/lessons'),
    (0, common_1.UseGuards)(jwt_auth_guards_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_lessons_service_1.AdminLessonsService])
], AdminLessonsController);
//# sourceMappingURL=admin-lessons.controller.js.map