import { Repository } from 'typeorm';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { Lesson } from 'src/entities/lesson.entity';
export declare class AdminExercisesService {
    private exerciseRepository;
    private submissionRepository;
    private lessonRepository;
    constructor(exerciseRepository: Repository<Exercise>, submissionRepository: Repository<ExerciseSubmission>, lessonRepository: Repository<Lesson>);
    getAllExercises(page: number, limit: number, difficulty?: string, lessonId?: number): Promise<{
        success: boolean;
        data: {
            exerciseId: number;
            exerciseTitle: string;
            difficulty: "easy" | "medium" | "hard";
            xpReward: number;
            maxScore: number;
            lessonTitle: string;
            sectionName: string;
            pathName: string;
            totalSubmissions: number;
            acceptedSubmissions: number;
            successRate: string | number;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getExerciseDetail(exerciseId: number): Promise<{
        success: boolean;
        data: Exercise;
    }>;
    getExerciseStatistics(exerciseId: number): Promise<{
        success: boolean;
        data: {
            overview: {
                totalSubmissions: number;
                uniqueUsers: number;
                acceptedSubmissions: number;
                successRate: string | number;
            };
            performance: {
                averageScore: string;
                averageAttempts: string;
            };
            distributions: {
                byStatus: {
                    status: any;
                    count: number;
                }[];
                byGrade: {
                    grade: any;
                    count: number;
                }[];
            };
        };
    }>;
    getExerciseSubmissions(exerciseId: number, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            submissionId: number;
            userId: number;
            username: string;
            status: "pending" | "accepted" | "wrong_answer" | "time_limit" | "runtime_error" | "compile_error";
            score: number;
            performanceGrade: string;
            executionTimeMs: number;
            memoryUsedMb: number;
            testCasesPassed: number;
            totalTestCases: number;
            submittedAt: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    createExercise(exerciseData: any): Promise<{
        success: boolean;
        message: string;
        data: Exercise;
    }>;
    updateExercise(exerciseId: number, exerciseData: any): Promise<{
        success: boolean;
        message: string;
    }>;
    updateExerciseStatus(exerciseId: number, isActive: boolean): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteExercise(exerciseId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getUserSubmittedExercises(userId: number, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            exerciseId: any;
            exerciseTitle: string;
            difficulty: "easy" | "medium" | "hard";
            lessonTitle: string;
            sectionName: string;
            pathName: string;
            totalAttempts: number;
            acceptedCount: number;
            bestScore: any;
            bestGrade: any;
            lastSubmittedAt: any;
            isCompleted: boolean;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUserExerciseSubmissions(userId: number, exerciseId: number, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            submissionId: number;
            status: "pending" | "accepted" | "wrong_answer" | "time_limit" | "runtime_error" | "compile_error";
            score: number;
            performanceGrade: string;
            executionTimeMs: number;
            memoryUsedMb: number;
            testCasesPassed: number;
            totalTestCases: number;
            language: string;
            submittedCode: string;
            aiFeedback: string;
            submittedAt: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getSubmissionDetail(submissionId: number): Promise<{
        success: boolean;
        data: {
            submissionId: number;
            userId: number;
            username: string;
            exerciseId: number;
            exerciseTitle: string;
            lessonTitle: string;
            status: "pending" | "accepted" | "wrong_answer" | "time_limit" | "runtime_error" | "compile_error";
            score: number;
            performanceGrade: string;
            executionTimeMs: number;
            memoryUsedMb: number;
            testCasesPassed: number;
            totalTestCases: number;
            language: string;
            submittedCode: string;
            aiFeedback: string;
            submittedAt: Date;
            testResults: import("../../entities/submission-test-results.entity").SubmissionTestResult[];
        };
    }>;
}
