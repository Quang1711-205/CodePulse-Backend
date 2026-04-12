import { AdminExerciseDetailsService } from '../services/admin-exercise-details.service';
export declare class AdminExerciseDetailsController {
    private readonly exerciseDetailsService;
    constructor(exerciseDetailsService: AdminExerciseDetailsService);
    createTestCase(id: number, body: {
        inputData: string;
        expectedOutput: string;
        isSample?: boolean;
        isHidden?: boolean;
        points?: number;
        timeLimitMs?: number;
        memoryLimitMb?: number;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/test-case.entity").TestCase;
    }>;
    getTestCases(id: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_test_cases: number;
            total_points: number;
            sample_cases: import("../../entities/test-case.entity").TestCase[];
            hidden_cases: import("../../entities/test-case.entity").TestCase[];
            all_cases: import("../../entities/test-case.entity").TestCase[];
        };
    }>;
    updateTestCase(id: number, body: {
        inputData?: string;
        expectedOutput?: string;
        isSample?: boolean;
        isHidden?: boolean;
        points?: number;
        timeLimitMs?: number;
        memoryLimitMb?: number;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/test-case.entity").TestCase;
    }>;
    deleteTestCase(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    batchUpdateTestCases(id: number, body: {
        testCases: Array<{
            test_case_id?: number;
            input_data: string;
            expected_output: string;
            is_sample?: boolean;
            is_hidden?: boolean;
            points?: number;
            display_order?: number;
        }>;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            created: number;
            updated: number;
            deleted: number;
        };
    }>;
    createMistake(id: number, body: {
        mistakeDescription: string;
        correctionHint?: string;
        exampleCode?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/common-mistakes.entity").CommonMistake;
    }>;
    getMistakes(id: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_mistakes: number;
            mistakes: import("../../entities/common-mistakes.entity").CommonMistake[];
        };
    }>;
    updateMistake(id: number, body: {
        mistakeDescription?: string;
        correctionHint?: string;
        exampleCode?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/common-mistakes.entity").CommonMistake;
    }>;
    deleteMistake(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    createStep(id: number, body: {
        stepNumber: number;
        stepDescription: string;
        hintText?: string;
        codeAtStep?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/exercise-steps.entity").ExerciseStep;
    }>;
    getSteps(id: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_steps: number;
            steps: import("../../entities/exercise-steps.entity").ExerciseStep[];
        };
    }>;
    updateStep(id: number, body: {
        stepNumber?: number;
        stepDescription?: string;
        hintText?: string;
        codeAtStep?: string;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/exercise-steps.entity").ExerciseStep;
    }>;
    deleteStep(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    reorderSteps(id: number, stepIds: number[]): Promise<{
        success: boolean;
        message: string;
    }>;
    getSolution(id: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            has_solution: boolean;
            solution: import("../../entities/exercise-solution.entity").ExerciseSolution;
        };
    }>;
    createOrUpdateSolution(id: number, body: {
        finalSolution: string;
        explanation?: string;
        timeComplexity?: string;
        spaceComplexity?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("../../entities/exercise-solution.entity").ExerciseSolution;
    }>;
    deleteSolution(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getAllExerciseDetails(id: number): Promise<{
        success: boolean;
        data: {
            exercise: {
                exercise_id: number;
                exercise_title: string;
                problem_description: string;
                difficulty: "easy" | "medium" | "hard";
                xp_reward: number;
            };
            test_cases: {
                total: number;
                items: import("../../entities/test-case.entity").TestCase[];
            };
            common_mistakes: {
                total: number;
                items: import("../../entities/common-mistakes.entity").CommonMistake[];
            };
            steps: {
                total: number;
                items: import("../../entities/exercise-steps.entity").ExerciseStep[];
            };
            solution: import("../../entities/exercise-solution.entity").ExerciseSolution;
        };
    }>;
}
