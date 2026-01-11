import { Repository } from 'typeorm';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { EmotionSnapshotService } from './emotion-snapshot.service';
import { EmotionSessionService } from './emotion-session.service';
export declare class EmotionSummaryService {
    private readonly summaryRepository;
    private readonly snapshotService;
    private readonly sessionService;
    private readonly logger;
    private readonly FLOW_CONFIDENCE_THRESHOLD;
    private readonly FLOW_STABILITY_THRESHOLD;
    constructor(summaryRepository: Repository<EmotionSessionSummary>, snapshotService: EmotionSnapshotService, sessionService: EmotionSessionService);
    generateSummary(sessionId: string): Promise<EmotionSessionSummary>;
    private calculateEmotionDistribution;
    private getDominantEmotion;
    private calculateHealthScores;
    private calculateAverageInterval;
    private calculateTimeAnalysis;
    private generateSuggestions;
    private determineAnalysisQuality;
    getSummary(sessionId: string): Promise<EmotionSessionSummary | null>;
    updateSummary(sessionId: string): Promise<EmotionSessionSummary>;
    deleteSummary(sessionId: string): Promise<void>;
    compareSessions(sessionIds: string[]): Promise<any>;
}
