import { Repository } from 'typeorm';
import { Exercise } from 'src/entities/exercise.entity';
import { TestCase } from 'src/entities/test-case.entity';
import { CommonMistake } from 'src/entities/common-mistakes.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { ExerciseSolution } from 'src/entities/exercise-solution.entity';
export declare class AdminExerciseDetailsService {
    private exerciseRepo;
    private testCaseRepo;
    private mistakeRepo;
    private stepRepo;
    private solutionRepo;
    constructor(exerciseRepo: Repository<Exercise>, testCaseRepo: Repository<TestCase>, mistakeRepo: Repository<CommonMistake>, stepRepo: Repository<ExerciseStep>, solutionRepo: Repository<ExerciseSolution>);
    createTestCase(exerciseId: number, dto: {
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
        data: TestCase;
    }>;
    getTestCases(exerciseId: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_test_cases: number;
            total_points: number;
            sample_cases: TestCase[];
            hidden_cases: TestCase[];
            all_cases: TestCase[];
        };
    }>;
    updateTestCase(testCaseId: number, dto: {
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
        data: TestCase;
    }>;
    deleteTestCase(testCaseId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    batchUpdateTestCases(exerciseId: number, testCases: Array<{
        test_case_id?: number;
        input_data: string;
        expected_output: string;
        is_sample?: boolean;
        is_hidden?: boolean;
        points?: number;
        display_order?: number;
    }>): Promise<{
        success: boolean;
        message: string;
        data: {
            created: number;
            updated: number;
            deleted: number;
        };
    }>;
    createMistake(exerciseId: number, dto: {
        mistakeDescription: string;
        correctionHint?: string;
        exampleCode?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: CommonMistake;
    }>;
    getMistakes(exerciseId: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_mistakes: number;
            mistakes: CommonMistake[];
        };
    }>;
    updateMistake(mistakeId: number, dto: {
        mistakeDescription?: string;
        correctionHint?: string;
        exampleCode?: string;
        displayOrder?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: CommonMistake;
    }>;
    deleteMistake(mistakeId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    createStep(exerciseId: number, dto: {
        stepNumber: number;
        stepDescription: string;
        hintText?: string;
        codeAtStep?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: ExerciseStep;
    }>;
    getSteps(exerciseId: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            total_steps: number;
            steps: ExerciseStep[];
        };
    }>;
    updateStep(stepId: number, dto: {
        stepNumber?: number;
        stepDescription?: string;
        hintText?: string;
        codeAtStep?: string;
        isActive?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
        data: ExerciseStep;
    }>;
    deleteStep(stepId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    reorderSteps(exerciseId: number, stepIds: number[]): Promise<{
        success: boolean;
        message: string;
    }>;
    createOrUpdateSolution(exerciseId: number, dto: {
        finalSolution: string;
        explanation?: string;
        timeComplexity?: string;
        spaceComplexity?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: ExerciseSolution;
    }>;
    getSolution(exerciseId: number): Promise<{
        success: boolean;
        data: {
            exercise_id: number;
            exercise_title: string;
            has_solution: boolean;
            solution: ExerciseSolution;
        };
    }>;
    deleteSolution(solutionId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getAllExerciseDetails(exerciseId: number): Promise<{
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
                items: TestCase[];
            };
            common_mistakes: {
                total: number;
                items: CommonMistake[];
            };
            steps: {
                total: number;
                items: ExerciseStep[];
            };
            solution: ExerciseSolution;
        };
    }>;
}
