import { MentalHealthAlert } from './Mentals-healths-alert.entity';
export declare enum InterventionType {
    BREAK_REMINDER = "break_reminder",
    STRESS_RELIEF = "stress_relief",
    FOCUS_TECHNIQUE = "focus_technique",
    SEEK_HELP = "seek_help",
    SCHEDULE_ADJUSTMENT = "schedule_adjustment",
    RESOURCE_SUGGESTION = "resource_suggestion",
    ENCOURAGEMENT = "encouragement",
    PROFESSIONAL_REFERRAL = "professional_referral"
}
export declare enum InterventionStatus {
    SENT = "sent",
    VIEWED = "viewed",
    ENGAGED = "engaged",
    COMPLETED = "completed",
    IGNORED = "ignored"
}
export declare class InterventionLog {
    id: string;
    userId: string;
    alertId: string | null;
    interventionType: InterventionType;
    status: InterventionStatus;
    message: string;
    content: {
        title?: string;
        description?: string;
        actions?: string[];
        resources?: Array<{
            type: string;
            url: string;
            title: string;
        }>;
        [key: string]: any;
    } | null;
    deliveryChannel: string;
    viewedAt: Date | null;
    engagedAt: Date | null;
    completedAt: Date | null;
    effectivenessRating: number | null;
    userFeedback: string | null;
    createdAt: Date;
    alert: MentalHealthAlert | null;
}
