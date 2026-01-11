import { EmotionSession } from './emotion-session.entity';
import { EmotionType } from './emotion-snapshot.entity';
export declare enum AnalysisQuality {
    EXCELLENT = "excellent",
    GOOD = "good",
    FAIR = "fair",
    POOR = "poor"
}
export declare class EmotionSessionSummary {
    id: string;
    sessionId: string;
    dominantEmotion: EmotionType;
    emotionDistribution: {
        negative: number;
        neutral: number;
        positive: number;
    };
    mentalHealthScore: number;
    focusScore: number;
    stressScore: number;
    flowTimeSeconds: number;
    positiveTimeSeconds: number;
    neutralTimeSeconds: number;
    negativeTimeSeconds: number;
    avgConfidence: number;
    avgStability: number;
    reliabilityRate: number;
    emotionChanges: number;
    emotionalVolatility: number;
    peakMoments: Array<{
        timestamp: number;
        emotion: string;
        confidence: number;
        elapsedSeconds: number;
    }> | null;
    struggleMoments: Array<{
        timestamp: number;
        emotion: string;
        confidence: number;
        elapsedSeconds: number;
    }> | null;
    suggestions: string[] | null;
    totalSnapshots: number;
    analysisQuality: AnalysisQuality;
    createdAt: Date;
    updatedAt: Date;
    session: EmotionSession;
}
