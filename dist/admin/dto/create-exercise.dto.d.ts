export declare class CreateExerciseDto {
    exerciseTitle: string;
    problemDescription: string;
    difficulty: 'easy' | 'medium' | 'hard';
    lessonId: number;
    xpReward: number;
    maxScore: number;
    initialCode?: string;
}
