import { EmotionSessionService } from '../services/emotion-session.service';
import { EmotionSummaryService } from '../services/emotion-summary.service';
import { SessionStatus } from '../entities/emotion-session.entity';
export declare class EmotionDashboardController {
    private readonly sessionService;
    private readonly summaryService;
    constructor(sessionService: EmotionSessionService, summaryService: EmotionSummaryService);
    getUserSessions(userId: string, limit?: number, offset?: number, status?: SessionStatus): Promise<{
        sessions: import("../entities/emotion-session.entity").EmotionSession[];
        total: number;
    }>;
    getSessionSummary(sessionId: string): Promise<{
        error: string;
        message: string;
        summary?: undefined;
    } | {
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
            timeBreakdown: {
                positive: number;
                neutral: number;
                negative: number;
            };
            qualityMetrics: {
                avgConfidence: number;
                avgStability: number;
                reliabilityRate: number;
            };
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
            totalSnapshots: number;
            analysisQuality: import("../entities/emotion-session-summary.entity").AnalysisQuality;
        };
        error?: undefined;
        message?: undefined;
    }>;
    getUserWeeklyTrend(userId: string): Promise<{
        startDate: Date;
        endDate: Date;
        dailyStats: any[];
    }>;
    getUserMonthlySummary(userId: string): Promise<{
        totalSessions: number;
        message: string;
        totalDuration?: undefined;
        avgMentalHealth?: undefined;
        avgFocus?: undefined;
        avgStress?: undefined;
        emotionDistribution?: undefined;
        topExercises?: undefined;
    } | {
        totalSessions: number;
        totalDuration: number;
        avgMentalHealth: number;
        avgFocus: number;
        avgStress: number;
        emotionDistribution: {
            negative: number;
            neutral: number;
            positive: number;
        };
        topExercises: any[];
        message?: undefined;
    }>;
    private getTopExercises;
    compareSessions(ids: string): Promise<any>;
    getWeeklyReport(userId: string): Promise<import("../services/emotion-summary.service").WeeklyReport>;
}
