import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
export declare class RecommendationsService {
    private readonly userRepo;
    private readonly pathRepo;
    private readonly lessonRepo;
    private readonly exerciseRepo;
    private readonly pathProgressRepo;
    private readonly lessonProgressRepo;
    private readonly submissionRepo;
    constructor(userRepo: Repository<User>, pathRepo: Repository<LearningPath>, lessonRepo: Repository<Lesson>, exerciseRepo: Repository<Exercise>, pathProgressRepo: Repository<UserPathProgress>, lessonProgressRepo: Repository<UserLessonProgress>, submissionRepo: Repository<ExerciseSubmission>);
    getRecommendations(userId: number): Promise<{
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
    private getRecommendedPaths;
    private getRecommendedLessons;
    private getRecommendedExercises;
}
