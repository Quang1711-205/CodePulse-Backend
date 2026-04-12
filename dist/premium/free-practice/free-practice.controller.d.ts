import { FreePracticeService } from './free-practice.service';
import { FilterExercisesDto, RunCodeDto, SubmitExerciseDto } from './dto/free-practice.dto';
export declare class FreePracticeController {
    private readonly svc;
    constructor(svc: FreePracticeService);
    listExercises(req: any, dto: FilterExercisesDto): Promise<{
        items: {
            exercise_id: number;
            title: string;
            slug: string;
            difficulty: "easy" | "medium" | "hard";
            topic_tag: string;
            exercise_type: "lesson_exercise" | "free_practice" | "challenge" | "assessment";
            xp_reward: number;
            time_limit_sec: number;
            language_code: string;
            user_status: "not_started" | "in_progress" | "completed";
            best_score: number;
            attempt_count: number;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            total_pages: number;
        };
        filters: {
            topics: any[];
            difficulties: any[];
        };
    }>;
    getUserProgress(req: any, courseId?: string): Promise<{
        summary: {
            total: number;
            completion_pct: number;
        };
        topic_breakdown: {
            total: number;
            topic_tag: string;
        }[];
        recent_submissions: import("../entities/premium").PremiumCodeSubmission[];
    }>;
    getDetail(req: any, id: number): Promise<{
        sample_test_cases: {
            test_case_id: number;
            input: string;
            expected_output: string;
        }[];
        hints: any;
        user_status: "not_started" | "in_progress" | "completed";
        best_score: number;
        attempt_count: number;
        last_code: string;
        last_language: string;
        exercise_id: number;
        title: string;
        slug: string;
        description: string;
        input_format: string;
        output_format: string;
        constraints: string;
        sample_input: string;
        sample_output: string;
        explanation: string;
        difficulty: "easy" | "medium" | "hard";
        exercise_type: "lesson_exercise" | "free_practice" | "challenge" | "assessment";
        language_code: string;
        initial_code: string;
        time_limit_sec: number;
        memory_limit_mb: number;
        xp_reward: number;
        topic_tag: string;
    }>;
    getSubmissions(req: any, id: number): Promise<{
        submission_id: number;
        status: string;
        score: number;
        test_cases_passed: number;
        total_test_cases: number;
        execution_time_ms: number;
        language: string;
        ai_feedback: any;
        submitted_at: Date;
    }[]>;
    runCode(req: any, dto: RunCodeDto): Promise<{
        success: any;
        output: any;
        error: any;
        ai_explanation: any;
        stage: any;
    }>;
    submitExercise(req: any, dto: SubmitExerciseDto): Promise<{
        submission_id: number;
        verdict: string;
        success: boolean;
        pass_percentage: number;
        passed_tests: any;
        total_tests: any;
        performance_grade: any;
        execution_time_ms: any;
        message: any;
        test_results: any;
        detailed_logs: any;
        first_failure: any;
        ai_feedback: any;
        ai_code_review: any;
        xp_earned: number;
    }>;
}
