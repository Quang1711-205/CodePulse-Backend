import { Exercise } from './exercise.entity';
export declare class ExerciseSolution {
    solution_id: number;
    exercise_id: number;
    final_solution: string;
    explanation: string;
    time_complexity: string;
    space_complexity: string;
    created_at: Date;
    updated_at: Date;
    exercise: Exercise;
}
