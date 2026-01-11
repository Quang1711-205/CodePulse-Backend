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
exports.PathsController = void 0;
const common_1 = require("@nestjs/common");
const paths_service_1 = require("./paths.service");
let PathsController = class PathsController {
    constructor(pathsService) {
        this.pathsService = pathsService;
    }
    getAllPaths() {
        return this.pathsService.getAllPaths();
    }
    getLessons(pathId, userId) {
        return this.pathsService.getLessonsWithProgress(pathId, userId);
    }
};
exports.PathsController = PathsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PathsController.prototype, "getAllPaths", null);
__decorate([
    (0, common_1.Get)(':pathId/lessons'),
    __param(0, (0, common_1.Param)('pathId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], PathsController.prototype, "getLessons", null);
exports.PathsController = PathsController = __decorate([
    (0, common_1.Controller)('path'),
    __metadata("design:paramtypes", [paths_service_1.PathsService])
], PathsController);
//# sourceMappingURL=paths.controller.js.map