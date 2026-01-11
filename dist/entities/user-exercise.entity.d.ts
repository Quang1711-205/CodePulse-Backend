import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { UserExerciseSubmission } from './user-exercise-submission.entity';
export declare class UserExercise {
    id: number;
    userId: number;
    exerciseId: number;
    status: string;
    lastSubmissionId: number;
    codeSubmitted: string;
    feedback: string;
    attemptsCount: number;
    firstSubmittedAt: Date;
    lastSubmittedAt: Date;
    user: User;
    exercise: Exercise;
    lastSubmission: UserExerciseSubmission;
}
