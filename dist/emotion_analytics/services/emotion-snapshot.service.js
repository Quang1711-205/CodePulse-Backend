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
var EmotionSnapshotService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionSnapshotService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emotion_snapshot_entity_1 = require("../entities/emotion-snapshot.entity");
const emotion_session_service_1 = require("./emotion-session.service");
let EmotionSnapshotService = EmotionSnapshotService_1 = class EmotionSnapshotService {
    constructor(snapshotRepository, sessionService) {
        this.snapshotRepository = snapshotRepository;
        this.sessionService = sessionService;
        this.logger = new common_1.Logger(EmotionSnapshotService_1.name);
    }
    async createSnapshot(dto) {
        const { sessionId, aiResult, bufferSize } = dto;
        const isReliable = this.validateAiResult(aiResult);
        if (!isReliable) {
            this.logger.warn(`Low confidence AI result: confidence=${aiResult.confidence}, stability=${aiResult.stability}`);
        }
        const session = await this.sessionService.getSession(sessionId);
        const now = new Date();
        const elapsedSeconds = (now.getTime() - session.startedAt.getTime()) / 1000;
        const snapshot = this.snapshotRepository.create({
            sessionId,
            emotion: aiResult.emotion,
            emotionVi: aiResult.emotion_vi,
            confidence: aiResult.confidence,
            stability: aiResult.stability,
            strength: aiResult.strength,
            isReliable: isReliable,
            probabilities: aiResult.probabilities,
            timestamp: new Date(aiResult.timestamp * 1000),
            elapsedSeconds: parseFloat(elapsedSeconds.toFixed(3)),
            bufferSize: bufferSize || null,
        });
        const savedSnapshot = await this.snapshotRepository.save(snapshot);
        await this.sessionService.updateSessionMetadata(sessionId, {
            lastSnapshotAt: savedSnapshot.timestamp,
            totalSnapshots: session.totalSnapshots + 1,
        });
        this.logger.debug(`Snapshot created for session ${sessionId}: ${aiResult.emotion} (${(aiResult.confidence * 100).toFixed(1)}%)`);
        return savedSnapshot;
    }
    async getSessionSnapshots(sessionId) {
        const snapshots = await this.snapshotRepository.find({
            where: { sessionId },
            order: { timestamp: 'ASC' }
        });
        return snapshots || [];
    }
    async getRecentSnapshots(sessionId, limit = 10) {
        return this.snapshotRepository.find({
            where: { sessionId },
            order: { elapsedSeconds: 'DESC' },
            take: limit,
        });
    }
    async getSnapshotsInTimeRange(sessionId, startSeconds, endSeconds) {
        return this.snapshotRepository
            .createQueryBuilder('snapshot')
            .where('snapshot.sessionId = :sessionId', { sessionId })
            .andWhere('snapshot.elapsedSeconds >= :startSeconds', { startSeconds })
            .andWhere('snapshot.elapsedSeconds <= :endSeconds', { endSeconds })
            .orderBy('snapshot.elapsedSeconds', 'ASC')
            .getMany();
    }
    async getSnapshotsByEmotion(sessionId, emotion) {
        return this.snapshotRepository.find({
            where: { sessionId, emotion },
            order: { elapsedSeconds: 'ASC' },
        });
    }
    async getReliableSnapshots(sessionId) {
        return this.snapshotRepository.find({
            where: {
                sessionId,
                isReliable: true,
            },
            order: { elapsedSeconds: 'ASC' },
        });
    }
    async countSnapshotsByEmotion(sessionId) {
        const snapshots = await this.getSessionSnapshots(sessionId);
        const counts = {
            [emotion_snapshot_entity_1.EmotionType.NEGATIVE]: 0,
            [emotion_snapshot_entity_1.EmotionType.NEUTRAL]: 0,
            [emotion_snapshot_entity_1.EmotionType.POSITIVE]: 0,
        };
        for (const snapshot of snapshots) {
            counts[snapshot.emotion]++;
        }
        return counts;
    }
    async calculateAverageMetrics(sessionId) {
        const snapshots = await this.getSessionSnapshots(sessionId);
        if (snapshots.length === 0) {
            return {
                avgConfidence: 0,
                avgStability: 0,
                reliabilityRate: 0,
            };
        }
        const sumConfidence = snapshots.reduce((sum, s) => sum + Number(s.confidence), 0);
        const sumStability = snapshots.reduce((sum, s) => sum + Number(s.stability), 0);
        const reliableCount = snapshots.filter((s) => s.isReliable).length;
        return {
            avgConfidence: sumConfidence / snapshots.length,
            avgStability: sumStability / snapshots.length,
            reliabilityRate: reliableCount / snapshots.length,
        };
    }
    async detectEmotionChanges(sessionId) {
        const snapshots = await this.getSessionSnapshots(sessionId);
        if (snapshots.length < 2) {
            return 0;
        }
        let changes = 0;
        for (let i = 1; i < snapshots.length; i++) {
            if (snapshots[i].emotion !== snapshots[i - 1].emotion) {
                changes++;
            }
        }
        return changes;
    }
    async calculateVolatility(sessionId) {
        const snapshots = await this.getSessionSnapshots(sessionId);
        if (snapshots.length < 2) {
            return 0;
        }
        const confidences = snapshots.map((s) => Number(s.confidence));
        const mean = confidences.reduce((sum, c) => sum + c, 0) / confidences.length;
        const variance = confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) /
            confidences.length;
        const stdDev = Math.sqrt(variance);
        return Math.min(stdDev / 0.5, 1);
    }
    async findPeakMoments(sessionId, limit = 5) {
        const snapshots = await this.snapshotRepository
            .createQueryBuilder('snapshot')
            .where('snapshot.sessionId = :sessionId', { sessionId })
            .andWhere('snapshot.emotion = :emotion', {
            emotion: emotion_snapshot_entity_1.EmotionType.POSITIVE,
        })
            .orderBy('snapshot.confidence', 'DESC')
            .addOrderBy('snapshot.stability', 'DESC')
            .limit(limit)
            .getMany();
        return snapshots.map((s) => ({
            timestamp: s.timestamp.getTime() / 1000,
            emotion: s.emotion,
            confidence: Number(s.confidence),
            elapsedSeconds: Number(s.elapsedSeconds),
        }));
    }
    async findStruggleMoments(sessionId, limit = 5) {
        const snapshots = await this.snapshotRepository
            .createQueryBuilder('snapshot')
            .where('snapshot.sessionId = :sessionId', { sessionId })
            .andWhere('snapshot.emotion = :emotion', {
            emotion: emotion_snapshot_entity_1.EmotionType.NEGATIVE,
        })
            .orderBy('snapshot.confidence', 'DESC')
            .addOrderBy('snapshot.stability', 'DESC')
            .limit(limit)
            .getMany();
        return snapshots.map((s) => ({
            timestamp: s.timestamp.getTime() / 1000,
            emotion: s.emotion,
            confidence: Number(s.confidence),
            elapsedSeconds: Number(s.elapsedSeconds),
        }));
    }
    async deleteSessionSnapshots(sessionId) {
        await this.snapshotRepository.delete({ sessionId });
        this.logger.log(`Snapshots deleted for session ${sessionId}`);
    }
    async createSnapshotBatch(dto) {
        const { sessionId, aiResults } = dto;
        const session = await this.sessionService.getSession(sessionId);
        const now = new Date();
        const snapshots = aiResults.map((aiResult) => {
            const elapsedSeconds = (new Date(aiResult.timestamp * 1000).getTime() -
                session.startedAt.getTime()) / 1000;
            return this.snapshotRepository.create({
                sessionId,
                emotion: aiResult.emotion,
                emotionVi: aiResult.emotion_vi,
                confidence: aiResult.confidence,
                stability: aiResult.stability,
                strength: aiResult.strength,
                isReliable: aiResult.is_reliable,
                probabilities: aiResult.probabilities,
                timestamp: new Date(aiResult.timestamp * 1000),
                elapsedSeconds: parseFloat(elapsedSeconds.toFixed(3)),
                bufferSize: null,
            });
        });
        const savedSnapshots = await this.snapshotRepository.save(snapshots);
        await this.sessionService.updateSessionMetadata(sessionId, {
            lastSnapshotAt: savedSnapshots[savedSnapshots.length - 1].timestamp,
            totalSnapshots: session.totalSnapshots + savedSnapshots.length,
        });
        this.logger.log(`Batch created ${savedSnapshots.length} snapshots for session ${sessionId}`);
        return savedSnapshots;
    }
    validateAiResult(aiResult) {
        const MIN_CONFIDENCE = 0.6;
        const MIN_STABILITY = 0.5;
        return (aiResult.confidence >= MIN_CONFIDENCE &&
            aiResult.stability >= MIN_STABILITY &&
            aiResult.is_reliable === true);
    }
};
exports.EmotionSnapshotService = EmotionSnapshotService;
exports.EmotionSnapshotService = EmotionSnapshotService = EmotionSnapshotService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emotion_snapshot_entity_1.EmotionSnapshot, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        emotion_session_service_1.EmotionSessionService])
], EmotionSnapshotService);
//# sourceMappingURL=emotion-snapshot.service.js.map