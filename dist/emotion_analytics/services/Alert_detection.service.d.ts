import { Repository } from 'typeorm';
import { MentalHealthAlert } from '../entities/Mentals-healths-alert.entity';
import { EmotionSession } from '../entities/emotion-session.entity';
import { EmotionSnapshot } from '../entities/emotion-snapshot.entity';
import { EmotionSessionSummary } from '../entities/emotion-session-summary.entity';
export declare class AlertDetectionService {
    private readonly alertRepo;
    private readonly sessionRepo;
    private readonly snapshotRepo;
    private readonly summaryRepo;
    private readonly logger;
    private readonly THRESHOLDS;
    constructor(alertRepo: Repository<MentalHealthAlert>, sessionRepo: Repository<EmotionSession>, snapshotRepo: Repository<EmotionSnapshot>, summaryRepo: Repository<EmotionSessionSummary>);
    detectStressSpike(sessionId: string, summary: EmotionSessionSummary): Promise<MentalHealthAlert | null>;
    detectProlongedNegative(sessionId: string, snapshots: EmotionSnapshot[]): Promise<MentalHealthAlert | null>;
    detectLowFocus(sessionId: string, summary: EmotionSessionSummary): Promise<MentalHealthAlert | null>;
    detectEmotionalInstability(sessionId: string, summary: EmotionSessionSummary): Promise<MentalHealthAlert | null>;
    analyzeSessionCompletion(sessionId: string): Promise<MentalHealthAlert[]>;
    detectBurnoutRisk(userId: string): Promise<MentalHealthAlert | null>;
    detectDecliningMentalHealth(userId: string): Promise<MentalHealthAlert | null>;
    detectConsistentStruggle(userId: string): Promise<MentalHealthAlert | null>;
    detectAvoidancePattern(userId: string): Promise<MentalHealthAlert | null>;
    runPatternAnalysis(userId: string): Promise<MentalHealthAlert[]>;
    private createAlert;
    getUserActiveAlerts(userId: string): Promise<MentalHealthAlert[]>;
    acknowledgeAlert(alertId: string): Promise<MentalHealthAlert>;
    resolveAlert(alertId: string): Promise<MentalHealthAlert>;
    dismissAlert(alertId: string): Promise<MentalHealthAlert>;
}
