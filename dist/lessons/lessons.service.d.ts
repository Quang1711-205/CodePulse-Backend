import { Repository } from 'typeorm';
import { Lesson } from '../entities/lesson.entity';
import { PathSection } from '../entities/path-sections.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserLessonProgress } from '../entities/user-lesson-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { ExerciseSubmission } from '../entities/exercise-submissions.entity';
import { LessonReviewQuiz } from '../entities/lesson-review-quizzes.entity';
export declare class LessonsService {
    private lessonRepo;
    private sectionRepo;
    private exerciseRepo;
    private lessonProgressRepo;
    private sectionProgressRepo;
    private pathProgressRepo;
    private submissionRepo;
    private quizRepo;
    constructor(lessonRepo: Repository<Lesson>, sectionRepo: Repository<PathSection>, exerciseRepo: Repository<Exercise>, lessonProgressRepo: Repository<UserLessonProgress>, sectionProgressRepo: Repository<UserSectionProgress>, pathProgressRepo: Repository<UserPathProgress>, submissionRepo: Repository<ExerciseSubmission>, quizRepo: Repository<LessonReviewQuiz>);
    getLessonsBySection(sectionId: number, userId: number): Promise<{
        success: boolean;
        data: {
            section: {
                sectionId: number;
                sectionName: string;
                description: string;
                pathId: number;
                pathName: string;
            };
            lessons: {
                lessonId: number;
                lessonTitle: string;
                estimatedMinutes: number;
                xpReward: number;
                displayOrder: number;
                totalExercises: number;
                completedExercises: number;
                progress: {
                    completionPercentage: number;
                    theoryViewed: boolean;
                    quizCompleted: boolean;
                    isCompleted: boolean;
                    completedAt: Date;
                    lastAccessedAt: Date;
                };
            }[];
        };
    }>;
    getLessonDetail(lessonId: number, userId: number): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            estimatedMinutes: number;
            xpReward: number;
            displayOrder: number;
            section: {
                sectionId: number;
                sectionName: string;
                pathId: number;
                pathName: string;
            };
            totalExercises: number;
            hasQuiz: boolean;
            quizInfo: {
                quizId: number;
                quizTitle: string;
                timeLimitMinutes: number;
                passingScore: number;
                xpReward: number;
            };
            progress: {
                completionPercentage: number;
                completedExercises: number;
                totalExercises: number;
                theoryViewed: boolean;
                quizCompleted: boolean;
                isCompleted: boolean;
                startedAt: Date;
                completedAt: Date;
                lastAccessedAt: Date;
            };
            navigation: {
                nextLesson: {
                    lessonId: number;
                    lessonTitle: string;
                    displayOrder: number;
                };
                previousLesson: {
                    lessonId: number;
                    lessonTitle: string;
                    displayOrder: number;
                };
            };
        };
    }>;
    getLessonContent(lessonId: number, userId: number): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            lessonContent: string;
            estimatedMinutes: number;
            xpReward: number;
        };
    }>;
    getLessonExercises(lessonId: number, userId: number): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            exercises: {
                exerciseId: number;
                exerciseTitle: string;
                difficulty: "easy" | "medium" | "hard";
                xpReward: number;
                hintCost: number;
                maxScore: number;
                displayOrder: number;
                isCompleted: boolean;
                bestScore: number;
                bestStatus: "pending" | "accepted" | "wrong_answer" | "time_limit" | "runtime_error" | "compile_error";
                totalSubmissions: number;
                lastSubmittedAt: Date;
            }[];
        };
    }>;
    getLessonProgress(lessonId: number, userId: number): Promise<{
        success: boolean;
        data: {
            hasStarted: boolean;
            completionPercentage: number;
            completedExercises: number;
            totalExercises: number;
            theoryViewed: boolean;
            quizCompleted: boolean;
            isCompleted: boolean;
            startedAt?: undefined;
            completedAt?: undefined;
            lastAccessedAt?: undefined;
        };
    } | {
        success: boolean;
        data: {
            hasStarted: boolean;
            completionPercentage: number;
            completedExercises: number;
            totalExercises: number;
            theoryViewed: boolean;
            quizCompleted: boolean;
            isCompleted: boolean;
            startedAt: Date;
            completedAt: Date;
            lastAccessedAt: Date;
        };
    }>;
    startLesson(lessonId: number, userId: number): Promise<{
        success: boolean;
        message: string;
        data: {
            lessonProgressId: number;
            completionPercentage: number;
        };
    }>;
    markTheoryViewed(lessonId: number, userId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getNextLesson(lessonId: number): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            displayOrder: number;
        };
    }>;
    getPreviousLesson(lessonId: number): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            displayOrder: number;
        };
    }>;
    updateLessonProgress(lessonId: number, userId: number): Promise<void>;
    private updateSectionProgress;
    private updatePathProgress;
}
