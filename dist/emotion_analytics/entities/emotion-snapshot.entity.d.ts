import { EmotionSession } from './emotion-session.entity';
export declare enum EmotionType {
    NEGATIVE = "negative",
    NEUTRAL = "neutral",
    POSITIVE = "positive"
}
export declare enum EmotionStrength {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high"
}
export declare class EmotionSnapshot {
    id: string;
    sessionId: string;
    emotion: EmotionType;
    emotionVi: string;
    confidence: number;
    stability: number;
    strength: EmotionStrength;
    isReliable: boolean;
    probabilities: {
        negative: number;
        neutral: number;
        positive: number;
    };
    timestamp: Date;
    elapsedSeconds: number;
    bufferSize: number | null;
    createdAt: Date;
    session: EmotionSession;
}
