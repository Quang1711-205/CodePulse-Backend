import { RecommendationsService } from './recommendations.service';
export declare class RecommendationsController {
    private readonly recommendationsService;
    constructor(recommendationsService: RecommendationsService);
    getRecommendations(req: any): Promise<{
        recommendedPaths: {
            pathId: number;
            pathName: string;
            description: string;
            difficultyLevel: "beginner" | "intermediate" | "advanced";
            estimatedHours: number;
            matchScore: number;
            reason: string;
            tags: any[];
        }[];
        recommendedLessons: {
            lessonId: number;
            lessonTitle: string;
            sectionName: string;
            pathName: string;
            estimatedMinutes: number;
            reason: string;
        }[];
        recommendedExercises: {
            exerciseId: number;
            exerciseTitle: string;
            difficulty: "easy" | "medium" | "hard";
            lessonTitle: string;
            xpReward: number;
            reason: string;
        }[];
    }>;
}
