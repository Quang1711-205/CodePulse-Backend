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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const user_learning_path_entity_1 = require("../entities/user-learning-path.entity");
const learning_path_entity_1 = require("../entities/learning-path.entity");
let UsersService = class UsersService {
    constructor(userRepo, ulpRepo, pathRepo) {
        this.userRepo = userRepo;
        this.ulpRepo = ulpRepo;
        this.pathRepo = pathRepo;
    }
    async assignPath(dto) {
        const user = await this.userRepo.findOne({ where: { id: dto.userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingPath = await this.ulpRepo.findOne({
            where: { userId: dto.userId },
        });
        if (existingPath) {
            throw new common_1.BadRequestException('User already has a learning path');
        }
        const path = await this.pathRepo.findOne({
            where: { name: dto.pathName },
        });
        if (!path) {
            throw new common_1.NotFoundException(`Learning path "${dto.pathName}" not found`);
        }
        const userPath = this.ulpRepo.create({
            userId: dto.userId,
            pathId: path.id,
        });
        await this.ulpRepo.save(userPath);
        return {
            success: true,
            pathId: path.id,
            pathName: path.name,
        };
    }
    async getUserPath(userId) {
        const userPath = await this.ulpRepo.findOne({
            where: { userId },
            relations: ['path'],
        });
        if (!userPath) {
            throw new common_1.NotFoundException('User has no learning path assigned');
        }
        return {
            pathId: userPath.path.id,
            pathName: userPath.path.name,
            assignedAt: userPath.assignedAt,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_learning_path_entity_1.UserLearningPath)),
    __param(2, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map