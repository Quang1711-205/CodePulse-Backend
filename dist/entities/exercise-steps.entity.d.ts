import { Exercise } from './exercise.entity';
import { HintUsage } from './hint-usage.entity';
export declare class ExerciseStep {
    step_id: number;
    exercise_id: number;
    step_number: number;
    step_description: string;
    hint_text: string;
    code_at_step: string;
    is_active: boolean;
    exercise: Exercise;
    hint_usages: HintUsage[];
}
