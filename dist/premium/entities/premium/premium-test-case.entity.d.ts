import { PremiumExercise } from './premium-exercise.entity';
export declare class PremiumTestCase {
    test_case_id: number;
    exercise_id: number;
    input: string;
    expected_output: string;
    is_sample: number;
    is_hidden: number;
    score_weight: number;
    display_order: number;
    exercise: PremiumExercise;
}
