import { Repository } from 'typeorm';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
import { EmotionSnapshotService } from './emotion-snapshot.service';
import { EmotionSessionService } from './emotion-session.service';
export interface WeeklyReport {
    userId: string;
    reportPeriod: {
        startDate: string;
        endDate: string;
    };
    summary: {
        totalSessions: number;
        totalDurationMinutes?: number;
        avgSessionDurationMinutes?: number;
        totalFlowTimeMinutes?: number;
        message?: string;
    };
    metrics: {
        mentalHealth: {
            current: number;
            trend: number;
            interpretation: string;
        };
        focus: {
            current: number;
            trend: number;
            interpretation: string;
        };
        stress: {
            current: number;
            trend: number;
            interpretation: string;
        };
        emotionalStability: {
            volatility: number;
            rating: 'stable' | 'moderate' | 'unstable';
        };
    } | null;
    emotionDistribution?: {
        negative: number;
        neutral: number;
        positive: number;
    };
    dailyBreakdown?: any[];
    trends: {
        mentalHealthTrend: number;
        focusTrend: number;
        stressTrend: number;
        sessionCountChange: number;
    } | null;
    insights: string[];
    recommendations: string[];
    generatedAt?: string;
}
export declare class EmotionSummaryService {
    private readonly summaryRepository;
    private readonly snapshotService;
    private readonly sessionService;
    private readonly logger;
    private readonly FLOW_CONFIDENCE_THRESHOLD;
    private readonly FLOW_STABILITY_THRESHOLD;
    private readonly MENTAL_HEALTH;
    private readonly STRESS;
    private readonly FOCUS;
    constructor(summaryRepository: Repository<EmotionSessionSummary>, snapshotService: EmotionSnapshotService, sessionService: EmotionSessionService);
    generateSummary(sessionId: string): Promise<EmotionSessionSummary>;
    private calculateHealthScoresFixed;
    private calculateTimeAnalysisFixed;
    private generateSuggestionsFixed;
    private calculateEmotionDistribution;
    private getDominantEmotion;
    private calculateAverageInterval;
    private countEmotionChanges;
    private calculateAverageDwellTime;
    private calculateVolatilityQuick;
    private findMaxNegativeStreak;
    private applySigmoidScaling;
    private clamp;
    private determineAnalysisQuality;
    getSummary(sessionId: string): Promise<EmotionSessionSummary | null>;
    updateSummary(sessionId: string): Promise<EmotionSessionSummary>;
    deleteSummary(sessionId: string): Promise<void>;
    compareSessions(sessionIds: string[]): Promise<any>;
    generateWeeklyReport(userId: string): Promise<WeeklyReport>;
    private aggregateDailyData;
    private calculateWeeklyTrends;
    private generateWeeklyInsights;
    private generateWeeklyRecommendations;
    private interpretTrend;
    private interpretStressTrend;
}
