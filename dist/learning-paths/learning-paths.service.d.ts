import { Repository } from 'typeorm';
import { LearningPath } from '../entities/learning-path.entity';
import { PathSection } from '../entities/path-sections.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { Lesson } from '../entities/lesson.entity';
export declare class LearningPathsService {
    private pathRepo;
    private sectionRepo;
    private pathProgressRepo;
    private sectionProgressRepo;
    private lessonRepo;
    constructor(pathRepo: Repository<LearningPath>, sectionRepo: Repository<PathSection>, pathProgressRepo: Repository<UserPathProgress>, sectionProgressRepo: Repository<UserSectionProgress>, lessonRepo: Repository<Lesson>);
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
    getPathSections(pathId: number, userId: number): Promise<{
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
    getPathProgress(pathId: number, userId: number): Promise<{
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
    startPath(pathId: number, userId: number): Promise<{
        success: boolean;
        message: string;
        data: {
            progressId: number;
            completionPercentage: number;
        };
    }>;
}
