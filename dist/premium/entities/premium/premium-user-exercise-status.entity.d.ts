import { PremiumExercise } from './premium-exercise.entity';
export declare class PremiumUserExerciseStatus {
    status_id: number;
    user_id: number;
    exercise_id: number;
    status: 'not_started' | 'in_progress' | 'completed';
    best_score: number | null;
    attempt_count: number;
    last_submitted_at: Date | null;
    completed_at: Date | null;
    created_at: Date;
    updated_at: Date;
    exercise: PremiumExercise;
}
