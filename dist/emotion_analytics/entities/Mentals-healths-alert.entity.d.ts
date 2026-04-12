import { EmotionSession } from './emotion-session.entity';
export declare enum AlertSeverity {
    INFO = "info",
    WARNING = "warning",
    CRITICAL = "critical",
    EMERGENCY = "emergency"
}
export declare enum AlertType {
    STRESS_SPIKE = "stress_spike",
    PROLONGED_NEGATIVE = "prolonged_negative",
    LOW_FOCUS = "low_focus",
    EMOTIONAL_INSTABILITY = "emotional_instability",
    BURNOUT_RISK = "burnout_risk",
    DECLINING_MENTAL_HEALTH = "declining_mental_health",
    CONSISTENT_STRUGGLE = "consistent_struggle",
    AVOIDANCE_PATTERN = "avoidance_pattern",
    IRREGULAR_SCHEDULE = "irregular_schedule",
    EXCESSIVE_STUDY = "excessive_study",
    LOW_ENGAGEMENT = "low_engagement"
}
export declare enum AlertStatus {
    ACTIVE = "active",
    ACKNOWLEDGED = "acknowledged",
    RESOLVED = "resolved",
    DISMISSED = "dismissed"
}
export declare class MentalHealthAlert {
    id: string;
    userId: string;
    sessionId: string | null;
    alertType: AlertType;
    severity: AlertSeverity;
    status: AlertStatus;
    message: string;
    detailedAnalysis: string | null;
    metadata: {
        trigger_value?: number;
        threshold?: number;
        duration?: number;
        affected_sessions?: string[];
        related_metrics?: Record<string, number>;
        [key: string]: any;
    };
    recommendations: Array<{
        priority: 'high' | 'medium' | 'low';
        action: string;
        description: string;
        resources?: string[];
    }>;
    riskScore: number;
    detectedAt: Date;
    acknowledgedAt: Date | null;
    resolvedAt: Date | null;
    notified: boolean;
    notificationChannels: string[] | null;
    createdAt: Date;
    updatedAt: Date;
    session: EmotionSession | null;
}
