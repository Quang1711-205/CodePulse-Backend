import { EmotionSessionService } from './emotion-session.service';
import { EmotionSnapshotService } from './emotion-snapshot.service';
import { EmotionSummaryService } from './emotion-summary.service';
import { EmotionAiService, KeystrokeData } from './emotion-ai.service';
import { SessionStatus } from '../entities/emotion-session.entity';
export interface StartSessionInput {
    userId: string;
    exerciseId: string;
    deviceType?: string;
    browser?: string;
}
export interface IngestKeystrokeInput {
    sessionId: string;
    keystroke: KeystrokeData;
}
export interface SessionWithSummary {
    session: any;
    summary: any;
    snapshots?: any[];
}
export declare class EmotionAnalyticsService {
    private readonly sessionService;
    private readonly snapshotService;
    private readonly summaryService;
    private readonly aiService;
    private readonly logger;
    constructor(sessionService: EmotionSessionService, snapshotService: EmotionSnapshotService, summaryService: EmotionSummaryService, aiService: EmotionAiService);
    startSession(input: StartSessionInput): Promise<{
        success: boolean;
        sessionId: string;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: SessionStatus;
            startedAt: Date;
        };
    }>;
    ingestSnapshot(sessionId: string, aiResult: any, bufferSize?: number): Promise<{
        success: boolean;
        snapshot: {
            id: string;
            emotion: import("../entities/emotion-snapshot.entity").EmotionType;
            emotionVi: string;
            confidence: number;
            stability: number;
            isReliable: boolean;
            timestamp: Date;
            elapsedSeconds: number;
        };
    }>;
    processKeystroke(input: IngestKeystrokeInput): Promise<{
        success: boolean;
        hasNewPrediction: boolean;
        error: {
            code: string;
            message: string;
        };
        aiHealthy: boolean;
        prediction?: undefined;
        bufferStatus?: undefined;
    } | {
        success: boolean;
        hasNewPrediction: boolean;
        prediction: {
            emotion: any;
            emotionVi: any;
            confidence: any;
            emoji: any;
        };
        aiHealthy: boolean;
        error?: undefined;
        bufferStatus?: undefined;
    } | {
        success: boolean;
        hasNewPrediction: boolean;
        bufferStatus: {
            size: any;
            ready: any;
        };
        aiHealthy: boolean;
        error?: undefined;
        prediction?: undefined;
    }>;
    endSessionAndSummarize(sessionId: string): Promise<{
        success: boolean;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: SessionStatus.COMPLETED | SessionStatus.ABANDONED | SessionStatus.ERROR;
            startedAt: Date;
            endedAt: Date;
            durationSeconds: number;
            totalSnapshots: number;
        };
        summary: {
            dominantEmotion: import("../entities/emotion-snapshot.entity").EmotionType;
            emotionDistribution: {
                negative: number;
                neutral: number;
                positive: number;
            };
            mentalHealthScore: number;
            focusScore: number;
            stressScore: number;
            flowTimeSeconds: number;
            avgConfidence: number;
            avgStability: number;
            emotionChanges: number;
            emotionalVolatility: number;
            peakMoments: {
                timestamp: number;
                emotion: string;
                confidence: number;
                elapsedSeconds: number;
            }[];
            struggleMoments: {
                timestamp: number;
                emotion: string;
                confidence: number;
                elapsedSeconds: number;
            }[];
            suggestions: string[];
            analysisQuality: import("../entities/emotion-session-summary.entity").AnalysisQuality;
        };
    } | {
        success: boolean;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: SessionStatus;
            startedAt: Date;
            endedAt: Date;
            durationSeconds: number;
            totalSnapshots: number;
        };
        summary: {
            dominantEmotion: import("../entities/emotion-snapshot.entity").EmotionType;
            emotionDistribution: {
                negative: number;
                neutral: number;
                positive: number;
            };
            mentalHealthScore: number;
            focusScore: number;
            stressScore: number;
            flowTimeSeconds: number;
            avgConfidence: number;
            avgStability: number;
            emotionChanges: number;
            emotionalVolatility: number;
            peakMoments: {
                timestamp: number;
                emotion: string;
                confidence: number;
                elapsedSeconds: number;
            }[];
            struggleMoments: {
                timestamp: number;
                emotion: string;
                confidence: number;
                elapsedSeconds: number;
            }[];
            suggestions: string[];
            analysisQuality: import("../entities/emotion-session-summary.entity").AnalysisQuality;
        };
        message?: undefined;
    }>;
    getSessionDetail(sessionId: string): Promise<SessionWithSummary>;
    getUserDashboardStats(userId: string, timeRange?: 'week' | 'month' | 'all'): Promise<{
        totalSessions: number;
        avgMentalHealth: number;
        avgFocus: number;
        avgStress: number;
        emotionDistribution: {
            negative: number;
            neutral: number;
            positive: number;
        };
        recentSessions: {
            id: string;
            exerciseId: string;
            startedAt: Date;
            durationSeconds: number;
            dominantEmotion: import("../entities/emotion-snapshot.entity").EmotionType;
            mentalHealthScore: number;
        }[];
    }>;
    abandonSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    healthCheck(): Promise<{
        status: string;
        ai_service: string;
        timestamp: string;
    }>;
    getSessionSnapshots(sessionId: string, options?: {
        limit?: number;
        offset?: number;
    }): Promise<{
        sessionId: string;
        total: number;
        limit: number;
        offset: number;
        snapshots: {
            id: string;
            emotion: import("../entities/emotion-snapshot.entity").EmotionType;
            emotionVi: string;
            emoji: string;
            confidence: number;
            stability: number;
            strength: import("../entities/emotion-snapshot.entity").EmotionStrength;
            isReliable: boolean;
            probabilities: {
                negative: number;
                neutral: number;
                positive: number;
            };
            timestamp: Date;
            elapsedSeconds: number;
        }[];
    }>;
    ingestSnapshotBatch(sessionId: string, aiResults: any[]): Promise<{
        success: boolean;
        count: number;
        snapshots: {
            id: string;
            emotion: import("../entities/emotion-snapshot.entity").EmotionType;
            confidence: number;
            timestamp: Date;
        }[];
    }>;
}
