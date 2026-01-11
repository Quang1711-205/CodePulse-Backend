import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export interface AiPredictionResponse {
    emotion: 'negative' | 'neutral' | 'positive';
    emotion_vi: string;
    emoji: string;
    description: string;
    confidence: number;
    stability: number;
    strength: 'low' | 'medium' | 'high';
    is_reliable: boolean;
    probabilities: {
        negative: number;
        neutral: number;
        positive: number;
    };
    suggestion: string;
    timestamp: number;
}
export interface KeystrokeData {
    timestamp: number;
    event_type: 'keydown' | 'keyup';
    key_code: string;
    key_type?: 'letter' | 'digit' | 'control' | 'arrow' | 'other';
    dwell_time?: number;
    flight_time?: number;
}
export declare class EmotionAiService {
    private readonly httpService;
    private readonly configService;
    private readonly logger;
    private readonly aiBaseUrl;
    private readonly timeout;
    constructor(httpService: HttpService, configService: ConfigService);
    addKeystroke(keystroke: KeystrokeData): Promise<{
        status: string;
        buffer_size: number;
        ready: boolean;
    }>;
    getRealtimePrediction(): Promise<AiPredictionResponse | null>;
    predictFromKeystrokes(keystrokes: KeystrokeData[]): Promise<AiPredictionResponse>;
    predictFromFeatures(features: Record<string, number>): Promise<AiPredictionResponse>;
    resetBuffer(): Promise<void>;
    checkHealth(): Promise<boolean>;
    getModelInfo(): Promise<any>;
}
