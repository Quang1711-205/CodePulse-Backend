import { Repository } from 'typeorm';
import { EmotionSnapshot, EmotionType } from '../entities/emotion-snapshot.entity';
import { EmotionSessionService } from './emotion-session.service';
import { AiPredictionResponse } from './emotion-ai.service';
export interface CreateSnapshotDto {
    sessionId: string;
    aiResult: AiPredictionResponse;
    bufferSize?: number;
}
export declare class EmotionSnapshotService {
    private readonly snapshotRepository;
    private readonly sessionService;
    private readonly logger;
    constructor(snapshotRepository: Repository<EmotionSnapshot>, sessionService: EmotionSessionService);
    createSnapshot(dto: CreateSnapshotDto): Promise<EmotionSnapshot>;
    getSessionSnapshots(sessionId: string): Promise<EmotionSnapshot[]>;
    getRecentSnapshots(sessionId: string, limit?: number): Promise<EmotionSnapshot[]>;
    getSnapshotsInTimeRange(sessionId: string, startSeconds: number, endSeconds: number): Promise<EmotionSnapshot[]>;
    getSnapshotsByEmotion(sessionId: string, emotion: EmotionType): Promise<EmotionSnapshot[]>;
    getReliableSnapshots(sessionId: string): Promise<EmotionSnapshot[]>;
    countSnapshotsByEmotion(sessionId: string): Promise<Record<EmotionType, number>>;
    calculateAverageMetrics(sessionId: string): Promise<{
        avgConfidence: number;
        avgStability: number;
        reliabilityRate: number;
    }>;
    detectEmotionChanges(sessionId: string): Promise<number>;
    calculateVolatility(sessionId: string): Promise<number>;
    findPeakMoments(sessionId: string, limit?: number): Promise<Array<{
        timestamp: number;
        emotion: string;
        confidence: number;
        elapsedSeconds: number;
    }>>;
    findStruggleMoments(sessionId: string, limit?: number): Promise<Array<{
        timestamp: number;
        emotion: string;
        confidence: number;
        elapsedSeconds: number;
    }>>;
    deleteSessionSnapshots(sessionId: string): Promise<void>;
    createSnapshotBatch(dto: {
        sessionId: string;
        aiResults: AiPredictionResponse[];
    }): Promise<EmotionSnapshot[]>;
    private validateAiResult;
}
