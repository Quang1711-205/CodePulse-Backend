import { PlacementService } from './placement.service';
import { CodeJudgeService } from './code-judge.service';
import { SubmitPlacementDto, SkipPlacementDto, GetResultQueryDto } from './dto/placement.dto';
export declare class PlacementController {
    private readonly placementService;
    private readonly judgeService;
    private readonly logger;
    constructor(placementService: PlacementService, judgeService: CodeJudgeService);
    runCode(body: {
        code: string;
        language: string;
        input?: string;
    }): Promise<{
        success: boolean;
        output: string;
        error?: string;
    }>;
    judgeHealth(): Promise<{
        judge_server: string;
        message: string;
    }>;
    getPlacementTest(courseId: number, userId: number): Promise<{
        assessment_id: number;
        title: string;
        course_id: number;
        course_name: string;
        time_limit_min: number;
        passing_score: number;
        xp_reward: number;
        judge_status: string;
        has_prev_result: boolean;
        prev_score: number;
        instructions: string[];
        total_exercises: number;
        exercises: {
            exercise_id: any;
            title: any;
            description: any;
            difficulty: any;
            topic_tag: any;
            initial_code: any;
            sample_cases: any[];
            time_limit_sec: any;
            memory_limit_mb: any;
            language_code: any;
            section_name: any;
        }[];
    }>;
    submitPlacement(courseId: number, dto: SubmitPlacementDto, authHeader?: string): Promise<{
        exercise_results: {
            exercise_id: number;
            topic_tag: any;
            score: number;
            passed: boolean;
            verdict: string;
            passed_tests: number;
            total_tests: number;
            execution_time_ms: number;
            skipped: boolean;
            sample_logs: any[];
        }[];
        result_id: number;
        score: number;
        passed: boolean;
        passing_score: number;
        xp_earned: number;
        ai_feedback: string;
        submitted_at: Date;
        topic_breakdown: {
            topic: string;
            score: number;
            total_questions: number;
            correct: number;
            status: string;
            badge: {
                color: string;
                label: string;
            };
        }[];
        roadmap_changes: {
            total_updated: number;
            updates: {
                section_id: number;
                old_status: string;
                new_status: string;
                reason: string;
                badge: {
                    color: string;
                    label: string;
                };
            }[];
        };
        current_roadmap: {
            section_id: number;
            section_name: any;
            current_status: import("../onboarding/entities/user-roadmap.entity").RoadmapCurrentStatus;
            mastery_score: number;
            badge: {
                color: string;
                label: string;
            };
        }[];
        next_steps: {
            retake_test: string;
            start_learning: string;
            view_roadmap: string;
        };
    }>;
    skipPlacement(courseId: number, dto: SkipPlacementDto): Promise<{
        skipped: boolean;
        message: string;
        note: string;
        next_steps: {
            start_learning: string;
            do_test_later: string;
        };
    }>;
    getResult(courseId: number, query: GetResultQueryDto): Promise<{
        result_id: number;
        score: number;
        passed: boolean;
        passing_score: number;
        xp_earned: number;
        ai_feedback: string;
        submitted_at: Date;
        topic_breakdown: {
            topic: string;
            score: number;
            total_questions: number;
            correct: number;
            status: string;
            badge: {
                color: string;
                label: string;
            };
        }[];
        roadmap_changes: {
            total_updated: number;
            updates: {
                section_id: number;
                old_status: string;
                new_status: string;
                reason: string;
                badge: {
                    color: string;
                    label: string;
                };
            }[];
        };
        current_roadmap: {
            section_id: number;
            section_name: any;
            current_status: import("../onboarding/entities/user-roadmap.entity").RoadmapCurrentStatus;
            mastery_score: number;
            badge: {
                color: string;
                label: string;
            };
        }[];
        next_steps: {
            retake_test: string;
            start_learning: string;
            view_roadmap: string;
        };
    }>;
    getHistory(courseId: number, userId: number): Promise<{
        total_attempts: number;
        best_score: number;
        history: {
            result_id: number;
            score: number;
            passed: boolean;
            xp_earned: number;
            submitted_at: Date;
        }[];
    }>;
}
