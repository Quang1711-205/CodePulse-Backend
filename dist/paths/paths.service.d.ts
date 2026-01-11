import { Repository } from 'typeorm';
import { LearningPath } from '../entities/learning-path.entity';
import { Lesson } from '../entities/lesson.entity';
import { Exercise } from '../entities/exercise.entity';
import { UserExercise } from '../entities/user-exercise.entity';
export declare class PathsService {
    private pathRepo;
    private lessonRepo;
    private exerciseRepo;
    private userExerciseRepo;
    constructor(pathRepo: Repository<LearningPath>, lessonRepo: Repository<Lesson>, exerciseRepo: Repository<Exercise>, userExerciseRepo: Repository<UserExercise>);
    getLessonsWithProgress(pathId: number, userId: number): Promise<{
        lessons: {
            id: any;
            title: any;
            sortOrder: any;
            totalExercises: number;
            completedExercises: number;
            isCompleted: boolean;
        }[];
    }>;
    getAllPaths(): Promise<LearningPath[]>;
}
