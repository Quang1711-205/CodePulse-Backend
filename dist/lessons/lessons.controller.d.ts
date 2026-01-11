import { LessonsService } from './lessons.service';
export declare class LessonsController {
    private lessonsService;
    constructor(lessonsService: LessonsService);
    getLessonsBySection(sectionId: number, req: any): Promise<{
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
    getLessonDetail(lessonId: number, req: any): Promise<{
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
    getLessonContent(lessonId: number, req: any): Promise<{
        success: boolean;
        data: {
            lessonId: number;
            lessonTitle: string;
            lessonContent: string;
            estimatedMinutes: number;
            xpReward: number;
        };
    }>;
    getLessonExercises(lessonId: number, req: any): Promise<{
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
    getLessonProgress(lessonId: number, req: any): Promise<{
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
    startLesson(lessonId: number, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            lessonProgressId: number;
            completionPercentage: number;
        };
    }>;
    markTheoryViewed(lessonId: number, req: any): Promise<{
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
}
