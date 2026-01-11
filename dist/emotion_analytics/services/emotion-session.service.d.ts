import { Repository } from 'typeorm';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionAiService } from './emotion-ai.service';
export interface StartSessionDto {
    userId: string;
    exerciseId: string;
    deviceType?: string;
    browser?: string;
}
export declare class EmotionSessionService {
    private readonly sessionRepository;
    private readonly aiService;
    private readonly logger;
    constructor(sessionRepository: Repository<EmotionSession>, aiService: EmotionAiService);
    startSession(dto: StartSessionDto): Promise<EmotionSession>;
    getSession(sessionId: string): Promise<EmotionSession>;
    getActiveSession(userId: string, exerciseId: string): Promise<EmotionSession | null>;
    updateSessionMetadata(sessionId: string, updates: {
        lastSnapshotAt?: Date;
        totalSnapshots?: number;
    }): Promise<void>;
    completeSession(sessionId: string): Promise<EmotionSession>;
    abandonSession(sessionId: string): Promise<EmotionSession>;
    markSessionError(sessionId: string, error: string): Promise<EmotionSession>;
    getUserSessions(userId: string, options?: {
        limit?: number;
        offset?: number;
        status?: SessionStatus;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        sessions: EmotionSession[];
        total: number;
    }>;
    getCompletedSessionsInRange(userId: string, startDate: Date, endDate: Date): Promise<EmotionSession[]>;
    deleteSession(sessionId: string): Promise<void>;
    cleanupStaleSessions(hoursThreshold?: number): Promise<number>;
}
