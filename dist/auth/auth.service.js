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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const user_entity_1 = require("../entities/user.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
let AuthService = class AuthService {
    constructor(userRepo, pathProgressRepo, jwtService) {
        this.userRepo = userRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const existingUser = await this.userRepo.findOne({
            where: [
                { username: dto.username },
                { email: dto.email },
            ],
        });
        if (existingUser) {
            if (existingUser.username === dto.username) {
                throw new common_1.ConflictException('Username already exists');
            }
            if (existingUser.email === dto.email) {
                throw new common_1.ConflictException('Email already exists');
            }
        }
        const password_hash = await bcrypt.hash(dto.password, 10);
        const user = this.userRepo.create({
            username: dto.username,
            email: dto.email,
            password_hash,
            full_name: dto.full_name || null,
            total_xp: 0,
            hint_points: 0,
            is_active: true,
        });
        try {
            await this.userRepo.save(user);
        }
        catch (error) {
            throw new common_1.BadRequestException('Failed to create user');
        }
        const token = this.jwtService.sign({
            userId: user.user_id,
            username: user.username,
        });
        return {
            success: true,
            message: 'Registration successful',
            data: {
                token,
                user: {
                    id: user.user_id,
                    username: user.username,
                    role: user.role,
                    email: user.email,
                    fullName: user.full_name,
                    totalXp: user.total_xp,
                    hintPoints: user.hint_points,
                },
                hasPath: false,
            },
        };
    }
    async login(dto) {
        const user = await this.userRepo.findOne({
            where: { username: dto.username },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid username or password');
        }
        if (!user.is_active) {
            throw new common_1.UnauthorizedException('Account is deactivated');
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid username or password');
        }
        user.last_login = new Date();
        await this.userRepo.save(user);
        const pathProgress = await this.pathProgressRepo.findOne({
            where: { user_id: user.user_id },
        });
        const token = this.jwtService.sign({
            userId: user.user_id,
            username: user.username,
            role: user.role
        });
        return {
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.user_id,
                    username: user.username,
                    email: user.email,
                    fullName: user.full_name,
                    role: user.role,
                    avatarUrl: user.avatar_url,
                    totalXp: user.total_xp,
                    hintPoints: user.hint_points,
                    lastLogin: user.last_login,
                },
                hasPath: !!pathProgress,
            },
        };
    }
    async validateUser(userId) {
        const user = await this.userRepo.findOne({
            where: { user_id: userId, is_active: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found or inactive');
        }
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map