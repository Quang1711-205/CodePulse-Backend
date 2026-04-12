import { Repository } from 'typeorm';
import { InterventionLog } from '../entities/Intervention-log.entity';
import { MentalHealthAlert } from '../entities/Mentals-healths-alert.entity';
export declare class InterventionService {
    private readonly interventionRepo;
    private readonly logger;
    constructor(interventionRepo: Repository<InterventionLog>);
    createInterventionFromAlert(alert: MentalHealthAlert): Promise<InterventionLog>;
    private mapAlertToIntervention;
    markAsViewed(interventionId: string): Promise<void>;
    markAsEngaged(interventionId: string): Promise<void>;
    markAsCompleted(interventionId: string): Promise<void>;
    submitFeedback(interventionId: string, rating: number, feedback?: string): Promise<void>;
    getUserInterventions(userId: string, limit?: number): Promise<InterventionLog[]>;
    getInterventionEffectiveness(userId: string): Promise<{
        totalSent: number;
        viewedRate: number;
        engagedRate: number;
        completedRate: number;
        avgRating: number;
    }>;
}
