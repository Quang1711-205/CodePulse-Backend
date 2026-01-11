export declare class StartSessionDto {
    userId: string;
    exerciseId: string;
    deviceType?: string;
    browser?: string;
}
export declare class KeystrokeDto {
    timestamp: number;
    event_type: 'keydown' | 'keyup';
    key_code: string;
    key_type?: string;
    dwell_time?: number;
    flight_time?: number;
}
export declare class ProcessKeystrokeDto {
    sessionId: string;
    keystroke: KeystrokeDto;
}
export declare class AiResultDto {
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
export declare class IngestSnapshotDto {
    sessionId: string;
    aiResult: AiResultDto;
    bufferSize?: number;
}
export declare class GetSessionsQueryDto {
    limit?: number;
    offset?: number;
    status?: string;
}
export declare class GetDashboardQueryDto {
    timeRange?: 'week' | 'month' | 'all';
}
