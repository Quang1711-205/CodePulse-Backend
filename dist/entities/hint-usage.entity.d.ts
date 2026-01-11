import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { ExerciseStep } from './exercise-steps.entity';
import { CommonMistake } from './common-mistakes.entity';
export declare class HintUsage {
    hint_usage_id: number;
    user_id: number;
    exercise_id: number;
    step_id: number;
    mistake_id: number;
    hint_type: 'step' | 'mistake' | 'ai_generated';
    hint_content: string;
    points_spent: number;
    used_at: Date;
    user: User;
    exercise: Exercise;
    step: ExerciseStep;
    mistake: CommonMistake;
}
