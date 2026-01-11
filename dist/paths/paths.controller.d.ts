import { PathsService } from './paths.service';
export declare class PathsController {
    private pathsService;
    constructor(pathsService: PathsService);
    getAllPaths(): Promise<import("../entities/learning-path.entity").LearningPath[]>;
    getLessons(pathId: number, userId: number): Promise<{
        lessons: {
            id: any;
            title: any;
            sortOrder: any;
            totalExercises: number;
            completedExercises: number;
            isCompleted: boolean;
        }[];
    }>;
}
