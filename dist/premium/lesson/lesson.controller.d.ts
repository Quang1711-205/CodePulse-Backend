import { LessonService } from './lesson.service';
import { MarkViewedDto, CompleteLessonDto, MarkExerciseCompletedDto, SubmitExerciseDto, RunCodeDto } from './dto/lesson.dto';
export declare class LessonController {
    private readonly lessonService;
    private readonly logger;
    constructor(lessonService: LessonService);
    getDashboard(courseId: number, userId: number): Promise<{
        user_id: number;
        course_id: number;
        today: {
            next_recommended: any;
            resume_lesson: {
                lesson_id: number;
                lesson_title: string;
            };
            xp_today: number;
        };
        progress: {
            completion_pct: number;
            lessons_completed: any;
            exercises_completed: any;
            total_time_minutes: any;
        };
        streak: {
            current_streak: any;
            last_updated: any;
        };
        alerts: {
            section_id: any;
            section_name: any;
            status: any;
            mastery_score: any;
            message: string;
        }[];
        daily_study_time: any[];
    }>;
    getLessonsBySection(sectionId: number, userId: number): Promise<{
        lessons: {
            lesson_id: number;
            lesson_title: string;
            slug: string;
            estimated_minutes: number;
            xp_reward: number;
            display_order: number;
            is_completed: boolean;
            theory_viewed: boolean;
            time_spent_min: any;
            exercises_total: number;
            exercises_passed: number;
        }[];
    }>;
    getExerciseHistory(exerciseId: number, userId: number): Promise<{
        exercise_id: number;
        stats: {
            total_attempts: number;
            total_accepted: number;
            best_score: any;
            best_time_ms: any;
        };
        history: {
            submission_id: any;
            status: any;
            score: any;
            test_cases_passed: any;
            total_test_cases: any;
            execution_time_ms: any;
            memory_used_mb: any;
            language: any;
            ai_feedback: any;
            submitted_at: any;
        }[];
    }>;
    runCode(dto: RunCodeDto, auth?: string): Promise<any>;
    submitExercise(dto: SubmitExerciseDto, auth?: string): Promise<any>;
    markExerciseCompleted(dto: MarkExerciseCompletedDto): Promise<{
        status: string;
        score: number;
        xp_earned: number;
        submission_id: number;
        lesson_progress: {
            completed_exercises: number;
            total_exercises: number;
            all_done: boolean;
        };
        roadmap_update: any;
        next_recommendation: any;
    }>;
    getLessonDetail(lessonId: number, userId: number): Promise<{
        lesson: {
            lesson_id: number;
            lesson_title: string;
            content: string;
            estimated_minutes: number;
            xp_reward: number;
            display_order: number;
        };
        exercises: {
            exercise_id: number;
            title: string;
            description: string;
            input_format: string;
            output_format: string;
            difficulty: string;
            language_code: string;
            initial_code: string;
            time_limit_sec: number;
            memory_limit_mb: number;
            xp_reward: number;
            hints: any[];
            sample_cases: any[];
            user_status: any;
        }[];
        progress: {
            theory_viewed: boolean;
            is_completed: boolean;
            time_spent_min: number;
            started_at: Date;
            completed_at: Date;
        };
        submission_history: {
            submission_id: any;
            exercise_id: any;
            exercise_title: any;
            status: any;
            score: any;
            test_cases_passed: any;
            total_test_cases: any;
            execution_time_ms: any;
            language: any;
            ai_feedback: any;
            submitted_at: any;
        }[];
        navigation: {
            prev: any;
            next: any;
        };
    }>;
    markViewed(lessonId: number, dto: MarkViewedDto): Promise<{
        viewed: boolean;
        lesson_id: number;
    }>;
    completeLesson(lessonId: number, dto: CompleteLessonDto): Promise<{
        completed: boolean;
        lesson_id: number;
        xp_earned: number;
    }>;
}
