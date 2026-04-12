import { Repository, DataSource } from 'typeorm';
import { Assessment } from './entities/assessment.entity';
import { AssessmentResult } from './entities/assessment-result.entity';
import { RoadmapUpdateLog } from './entities/roadmap-update-log.entity';
import { UserRoadmap } from '../onboarding/entities/user-roadmap.entity';
import { CourseSection } from '../course_premium/entities/course-section.entity';
import { Course } from '../course_premium/entities/course.entity';
import { CodeJudgeService } from './code-judge.service';
import { SubmitPlacementDto, SkipPlacementDto } from './dto/placement.dto';
export declare class PlacementService {
    private readonly assessRepo;
    private readonly resultRepo;
    private readonly logRepo;
    private readonly roadmapRepo;
    private readonly sectionRepo;
    private readonly courseRepo;
    private readonly ds;
    private readonly judgeService;
    private readonly logger;
    constructor(assessRepo: Repository<Assessment>, resultRepo: Repository<AssessmentResult>, logRepo: Repository<RoadmapUpdateLog>, roadmapRepo: Repository<UserRoadmap>, sectionRepo: Repository<CourseSection>, courseRepo: Repository<Course>, ds: DataSource, judgeService: CodeJudgeService);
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
    submitPlacement(courseId: number, dto: SubmitPlacementDto, authToken?: string): Promise<{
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
    getResult(courseId: number, userId: number, resultId?: number): Promise<{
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
    private _buildTopicBreakdown;
    private _scoreToStatus;
    private _buildAiFeedback;
    private _buildResultResponse;
    private _badge;
}
