import { PathSection } from './path-sections.entity';
import { AssessmentAttempt } from './assessment-attempts.entity';
export declare class ComprehensiveAssessment {
    assessment_id: number;
    section_id: number;
    assessment_type: 'preliminary' | 'advanced';
    assessment_title: string;
    description: string;
    time_limit_minutes: number;
    passing_score: number;
    xp_reward: number;
    is_active: boolean;
    created_at: Date;
    section: PathSection;
    attempts: AssessmentAttempt[];
}
