import { LearningPathsService } from './learning-paths.service';
export declare class LearningPathsController {
    private learningPathsService;
    constructor(learningPathsService: LearningPathsService);
    getAllPaths(difficulty?: string, sort?: string): Promise<{
        success: boolean;
        data: {
            pathId: number;
            pathName: string;
            description: string;
            imageUrl: string;
            difficultyLevel: "beginner" | "intermediate" | "advanced";
            estimatedHours: number;
            totalSections: number;
            totalLessons: number;
            totalStudents: number;
            rating: number;
            createdAt: Date;
        }[];
    }>;
    getPathDetail(pathId: number): Promise<{
        success: boolean;
        data: {
            pathId: number;
            pathName: string;
            description: string;
            imageUrl: string;
            difficultyLevel: "beginner" | "intermediate" | "advanced";
            estimatedHours: number;
            totalSections: number;
            totalStudents: number;
            rating: number;
            totalReviews: number;
            createdAt: Date;
        };
    }>;
    getPathSections(pathId: number, req: any): Promise<{
        success: boolean;
        data: {
            pathId: number;
            pathName: string;
            sections: {
                sectionId: number;
                sectionName: string;
                description: string;
                displayOrder: number;
                totalLessons: number;
                progress: {
                    completionPercentage: number;
                    isCompleted: boolean;
                    completedAt: Date;
                };
            }[];
        };
    }>;
    getPathProgress(pathId: number, req: any): Promise<{
        success: boolean;
        data: {
            hasStarted: boolean;
            completionPercentage: number;
            totalXpEarned: number;
            isCompleted: boolean;
            startedAt?: undefined;
            lastAccessed?: undefined;
            completedAt?: undefined;
        };
    } | {
        success: boolean;
        data: {
            hasStarted: boolean;
            completionPercentage: number;
            totalXpEarned: number;
            isCompleted: boolean;
            startedAt: Date;
            lastAccessed: Date;
            completedAt: Date;
        };
    }>;
    startPath(pathId: number, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            progressId: number;
            completionPercentage: number;
        };
    }>;
}
