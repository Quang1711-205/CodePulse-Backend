import { ComprehensiveAssessment } from './comprehensive-assessments.entity';
import { AssessmentPreliminaryQuestion } from './assessment-preliminary-questions.entity';
import { AssessmentAdvancedExercise } from './assessment-advanced-exercises.entity';
import { User } from './user.entity';
export declare class AssessmentAttempt {
    attempt_id: number;
    user_id: number;
    assessment_id: number;
    assessment_type: 'preliminary' | 'advanced';
    ai_generated_questions: any;
    user_answers: any;
    ai_feedback: string;
    score: number;
    total_points: number;
    percentage: number;
    status: 'excellent' | 'good' | 'passed' | 'failed';
    time_spent_seconds: number;
    started_at: Date;
    submitted_at: Date;
    graded_at: Date;
    user: User;
    assessment: ComprehensiveAssessment;
    preliminary_questions: AssessmentPreliminaryQuestion[];
    advanced_exercises: AssessmentAdvancedExercise[];
}
