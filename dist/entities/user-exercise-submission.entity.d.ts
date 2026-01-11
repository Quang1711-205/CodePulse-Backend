import { User } from './user.entity';
import { Exercise } from './exercise.entity';
export declare class UserExerciseSubmission {
    id: number;
    userId: number;
    exerciseId: number;
    codeSubmitted: string;
    feedback: string;
    status: string;
    createdAt: Date;
    user: User;
    exercise: Exercise;
}
