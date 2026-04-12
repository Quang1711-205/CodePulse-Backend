import { EmotionAnalyticsService } from '../services/emotion-analytics.service';
import { EmotionAiService, KeystrokeData } from '../services/emotion-ai.service';
export declare class StartSessionDto {
    userId: string;
    exerciseId: string;
    deviceType?: string;
    browser?: string;
}
export declare class IngestSnapshotDto {
    sessionId: string;
    aiResult: any;
    bufferSize?: number;
}
export declare class ProcessKeystrokeDto {
    sessionId: string;
    keystroke: KeystrokeData;
}
export declare class EmotionAnalyticsController {
    private readonly analyticsService;
    private readonly aiService;
    constructor(analyticsService: EmotionAnalyticsService, aiService: EmotionAiService);
    startSession(dto: StartSessionDto): Promise<{
        success: boolean;
        sessionId: string;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: import("../entities/emotion-session.entity").SessionStatus;
            startedAt: Date;
        };
    }>;
    ingestSnapshot(dto: IngestSnapshotDto): Promise<{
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
    ingestSnapshotBatch(dto: {
        sessionId: string;
        aiResults: any[];
    }): Promise<{
        success: boolean;
        count: number;
        snapshots: {
            id: string;
            emotion: import("../entities/emotion-snapshot.entity").EmotionType;
            confidence: number;
            timestamp: Date;
        }[];
    }>;
    processKeystroke(dto: ProcessKeystrokeDto): Promise<{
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
    endSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: import("../entities/emotion-session.entity").SessionStatus;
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
            suggestions: string[];
            analysisQuality: import("../entities/emotion-session-summary.entity").AnalysisQuality;
        };
        alerts: {
            total: number;
            session: {
                count: number;
                items: {
                    id: string;
                    type: import("../entities/Mentals-healths-alert.entity").AlertType;
                    severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                    message: string;
                    riskScore: number;
                }[];
            };
            pattern: {
                count: number;
                items: {
                    id: string;
                    type: import("../entities/Mentals-healths-alert.entity").AlertType;
                    severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                    message: string;
                    riskScore: number;
                }[];
            };
        };
        riskProfile: {
            level: import("../entities/Mental-health-risk-profile.entity").RiskLevel;
            score: number;
            interventionNeeded: boolean;
            recommendations: string[];
        };
        interventions: {
            count: number;
            items: {
                id: string;
                type: import("../entities/Intervention-log.entity").InterventionType;
                message: string;
                status: import("../entities/Intervention-log.entity").InterventionStatus;
            }[];
        };
    } | {
        success: boolean;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: import("../entities/emotion-session.entity").SessionStatus;
            startedAt: Date;
            endedAt: Date;
            durationSeconds: number;
            totalSnapshots: number;
        };
        summary: {
            dominantEmotion: string;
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
            emotionChanges: number;
            emotionalVolatility: number;
            peakMoments: any[];
            struggleMoments: any[];
            suggestions: string[];
            analysisQuality: string;
        };
        alerts: {
            total: number;
            session: {
                count: number;
                items: any[];
                critical?: undefined;
                warning?: undefined;
            };
            pattern: {
                count: number;
                items: any[];
                critical?: undefined;
                warning?: undefined;
            };
        };
        riskProfile: any;
        interventions: {
            count: number;
            items: any[];
        };
    } | {
        success: boolean;
        message: string;
        session: {
            id: string;
            userId: string;
            exerciseId: string;
            status: import("../entities/emotion-session.entity").SessionStatus;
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
            positiveTimeSeconds: number;
            neutralTimeSeconds: number;
            negativeTimeSeconds: number;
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
        alerts: {
            total: number;
            session: {
                count: number;
                critical: number;
                warning: number;
                items: {
                    id: string;
                    type: import("../entities/Mentals-healths-alert.entity").AlertType;
                    severity: import("../entities/Mentals-healths-alert.entity").AlertSeverity;
                    message: string;
                    riskScore: number;
                    detectedAt: Date;
                    recommendations: {
                        priority: "high" | "medium" | "low";
                        action: string;
                        description: string;
                        resources?: string[];
                    }[];
                }[];
            };
            pattern: {
                count: number;
                critical: number;
                warning: number;
                items: {
                    id: any;
                    type: any;
                    severity: any;
                    message: any;
                    riskScore: any;
                    detectedAt: any;
                    recommendations: any;
                }[];
            };
        };
        riskProfile: {
            level: any;
            score: number;
            components: {
                stress: number;
                burnout: number;
                engagement: number;
                stability: number;
            };
            trends: {
                mentalHealth7d: number;
                mentalHealth30d: number;
                focus7d: number;
                stress7d: number;
            };
            interventionNeeded: any;
            recommendations: any;
        };
        interventions: {
            count: number;
            items: {
                id: any;
                alertId: any;
                type: any;
                message: any;
                status: any;
                createdAt: any;
            }[];
        };
    }>;
    abandonSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getSessionDetail(sessionId: string): Promise<import("../services/emotion-analytics.service").SessionWithSummary>;
    getUserDashboard(userId: string, timeRange?: 'week' | 'month' | 'all'): Promise<{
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
    healthCheck(): Promise<{
        status: string;
        ai_service: string;
        timestamp: string;
    }>;
    testAiPrediction(keystrokes: KeystrokeData[]): Promise<import("../services/emotion-ai.service").AiPredictionResponse>;
    resetAiBuffer(): Promise<{
        success: boolean;
        message: string;
    }>;
    getSessionSnapshots(sessionId: string, limit?: number, offset?: number): Promise<{
        sessionId: string;
        total: number;
        limit: number;
        offset: number;
        snapshots: {
            id: string;
            emotion: import("../entities/emotion-snapshot.entity").EmotionType;
            emotionVi: string;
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
}
