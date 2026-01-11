import { Exercise } from './exercise.entity';
import { HintUsage } from './hint-usage.entity';
export declare class CommonMistake {
    mistake_id: number;
    exercise_id: number;
    mistake_description: string;
    correction_hint: string;
    example_code: string;
    display_order: number;
    exercise: Exercise;
    hint_usages: HintUsage[];
}
