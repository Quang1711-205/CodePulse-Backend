import { EmotionSnapshot } from './emotion-snapshot.entity';
import { EmotionSessionSummary } from './emotion-session-summary.entity';
export declare enum SessionStatus {
    ACTIVE = "active",
    COMPLETED = "completed",
    ABANDONED = "abandoned",
    ERROR = "error"
}
export declare class EmotionSession {
    id: string;
    userId: string;
    exerciseId: string;
    status: SessionStatus;
    startedAt: Date;
    endedAt: Date | null;
    durationSeconds: number | null;
    deviceType: string | null;
    browser: string | null;
    totalSnapshots: number;
    lastSnapshotAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    snapshots: EmotionSnapshot[];
    summary: EmotionSessionSummary;
}
