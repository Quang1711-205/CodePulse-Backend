import { PremiumExercise } from './premium-exercise.entity';
export declare class PremiumExerciseHint {
    hint_id: number;
    exercise_id: number;
    hint_text: string;
    hint_cost: number;
    display_order: number;
    exercise: PremiumExercise;
}
