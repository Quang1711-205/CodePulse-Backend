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
var EmotionSessionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionSessionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_session_entity_1 = require("../entities/emotion-session.entity");
const emotion_ai_service_1 = require("./emotion-ai.service");
let EmotionSessionService = EmotionSessionService_1 = class EmotionSessionService {
    constructor(sessionRepository, aiService) {
        this.sessionRepository = sessionRepository;
        this.aiService = aiService;
        this.logger = new common_1.Logger(EmotionSessionService_1.name);
    }
    async startSession(dto) {
        this.logger.log(`Starting emotion session for user ${dto.userId}, exercise ${dto.exerciseId}`);
        const activeSession = await this.sessionRepository.findOne({
            where: {
                userId: dto.userId,
                exerciseId: dto.exerciseId,
                status: emotion_session_entity_1.SessionStatus.ACTIVE,
            },
        });
        if (activeSession) {
            this.logger.warn(`User ${dto.userId} already has active session for exercise ${dto.exerciseId}`);
            throw new common_1.BadRequestException('You already have an active session for this exercise. Please end it first.');
        }
        try {
            await this.aiService.resetBuffer();
        }
        catch (error) {
            this.logger.warn(`Failed to reset AI buffer: ${error.message}`);
        }
        const session = this.sessionRepository.create({
            userId: dto.userId,
            exerciseId: dto.exerciseId,
            status: emotion_session_entity_1.SessionStatus.ACTIVE,
            startedAt: new Date(),
            deviceType: dto.deviceType || null,
            browser: dto.browser || null,
            totalSnapshots: 0,
            lastSnapshotAt: null,
        });
        const savedSession = await this.sessionRepository.save(session);
        this.logger.log(`Session ${savedSession.id} started successfully`);
        return savedSession;
    }
    async getSession(sessionId) {
        const session = await this.sessionRepository.findOne({
            where: { id: sessionId },
            relations: ['snapshots', 'summary'],
        });
        if (!session) {
            throw new common_1.NotFoundException(`Session ${sessionId} not found`);
        }
        return session;
    }
    async getActiveSession(userId, exerciseId) {
        return this.sessionRepository.findOne({
            where: {
                userId,
                exerciseId,
                status: emotion_session_entity_1.SessionStatus.ACTIVE,
            },
        });
    }
    async updateSessionMetadata(sessionId, updates) {
        await this.sessionRepository.update(sessionId, updates);
    }
    async completeSession(sessionId) {
        const session = await this.getSession(sessionId);
        if (session.status !== emotion_session_entity_1.SessionStatus.ACTIVE) {
            throw new common_1.BadRequestException(`Session ${sessionId} is not active (status: ${session.status})`);
        }
        const endedAt = new Date();
        let durationSeconds = Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000);
        if (durationSeconds < 0) {
            this.logger.warn(`⚠️ Negative duration: ${durationSeconds}s, setting to 0`);
            durationSeconds = 0;
        }
        if (durationSeconds === 0 && session.totalSnapshots > 0) {
            durationSeconds = 1;
        }
        session.status = emotion_session_entity_1.SessionStatus.COMPLETED;
        session.endedAt = endedAt;
        session.durationSeconds = durationSeconds;
        await this.sessionRepository.save(session);
        this.logger.log(`Session ${sessionId} completed. Duration: ${durationSeconds}s, Snapshots: ${session.totalSnapshots}`);
        return session;
    }
    async abandonSession(sessionId) {
        const session = await this.getSession(sessionId);
        const endedAt = new Date();
        const durationSeconds = Math.max(0, Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000));
        session.status = emotion_session_entity_1.SessionStatus.ABANDONED;
        session.endedAt = endedAt;
        session.durationSeconds = durationSeconds;
        await this.sessionRepository.save(session);
        this.logger.log(`Session ${sessionId} marked as abandoned`);
        return session;
    }
    async markSessionError(sessionId, error) {
        const session = await this.getSession(sessionId);
        const endedAt = new Date();
        const durationSeconds = Math.max(0, Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000));
        session.status = emotion_session_entity_1.SessionStatus.ERROR;
        session.endedAt = endedAt;
        session.durationSeconds = durationSeconds;
        await this.sessionRepository.save(session);
        this.logger.error(`Session ${sessionId} marked as error: ${error}`);
        return session;
    }
    async getUserSessions(userId, options) {
        const queryBuilder = this.sessionRepository
            .createQueryBuilder('session')
            .where('session.userId = :userId', { userId })
            .leftJoinAndSelect('session.summary', 'summary')
            .orderBy('session.startedAt', 'DESC');
        if (options?.status) {
            queryBuilder.andWhere('session.status = :status', {
                status: options.status,
            });
        }
        if (options?.startDate) {
            queryBuilder.andWhere('session.startedAt >= :startDate', {
                startDate: options.startDate,
            });
        }
        if (options?.endDate) {
            queryBuilder.andWhere('session.startedAt <= :endDate', {
                endDate: options.endDate,
            });
        }
        const total = await queryBuilder.getCount();
        if (options?.limit) {
            queryBuilder.limit(options.limit);
        }
        if (options?.offset) {
            queryBuilder.offset(options.offset);
        }
        const sessions = await queryBuilder.getMany();
        return { sessions, total };
    }
    async getCompletedSessionsInRange(userId, startDate, endDate) {
        return this.sessionRepository.find({
            where: {
                userId,
                status: emotion_session_entity_1.SessionStatus.COMPLETED,
                startedAt: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()),
                endedAt: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()),
            },
            relations: ['summary'],
            order: { startedAt: 'ASC' },
        });
    }
    async deleteSession(sessionId) {
        const session = await this.getSession(sessionId);
        await this.sessionRepository.remove(session);
        this.logger.log(`Session ${sessionId} deleted`);
    }
    async cleanupStaleSessions(hoursThreshold = 24) {
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - hoursThreshold);
        const staleSessions = await this.sessionRepository.find({
            where: {
                status: emotion_session_entity_1.SessionStatus.ACTIVE,
                startedAt: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()),
            },
        });
        const toAbandon = staleSessions.filter((s) => s.startedAt < cutoffTime);
        for (const session of toAbandon) {
            await this.abandonSession(session.id);
        }
        this.logger.log(`Cleaned up ${toAbandon.length} stale sessions`);
        return toAbandon.length;
    }
};
exports.EmotionSessionService = EmotionSessionService;
exports.EmotionSessionService = EmotionSessionService = EmotionSessionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_session_entity_1.EmotionSession, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        emotion_ai_service_1.EmotionAiService])
], EmotionSessionService);
//# sourceMappingURL=emotion-session.service.js.map