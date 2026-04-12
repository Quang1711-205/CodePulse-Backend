import { AdminUsersService } from '../services/admin-users.services';
export declare class AdminUsersController {
    private readonly usersService;
    constructor(usersService: AdminUsersService);
    getAllUsers(page?: number, limit?: number, search?: string, role?: string, status?: string): Promise<{
        success: boolean;
        data: import("../../entities/user.entity").User[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUserDetail(id: number): Promise<{
        success: boolean;
        data: {
            statistics: {
                enrolledCourses: number;
                completedExercises: number;
                totalSubmissions: number;
                totalXpEarned: number;
                acceptanceRate: string | number;
            };
            user_id: number;
            username: string;
            email: string;
            password_hash: string;
            full_name: string;
            avatar_url: string;
            total_xp: number;
            hint_points: number;
            created_at: Date;
            updated_at: Date;
            last_login: Date;
            is_active: boolean;
            role: string;
            level: number;
            current_streak: number;
            learning_path_id: number;
            exercises: import("../../entities/exercise.entity").Exercise[];
            userExercises: import("../../entities/user-exercise.entity").UserExercise[];
            learningPath: import("../../entities/learning-path.entity").LearningPath;
            submissions: import("../../entities/exercise-submissions.entity").ExerciseSubmission[];
            path_progresses: import("../../entities/user-path-progress.entity").UserPathProgress[];
            section_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            lesson_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            exercise_submissions: import("../../entities/exercise-submissions.entity").ExerciseSubmission[];
            quiz_attempts: import("../../entities/review-quiz-attempts.entity").ReviewQuizAttempt[];
            assessment_attempts: import("../../entities/assessment-attempts.entity").AssessmentAttempt[];
            challenges: import("../../entities/user-challenges.entity").UserChallenge[];
            badges: import("../../entities/user-badges.entity").UserBadge[];
            streak: import("../../entities/user-streaks.entity").UserStreak;
            global_leaderboard: import("../../entities/global-leaderboard.entity").GlobalLeaderboard;
            weekly_leaderboards: import("../../entities/weekly-leaderboard.entity").WeeklyLeaderboard[];
            xp_transactions: import("../../entities/xp-transactions.entity").XpTransaction[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            hint_usages: import("../../entities/hint-usage.entity").HintUsage[];
            comments: import("../../entities/exercise-comments.entity").ExerciseComment[];
            comment_likes: import("../../entities/comment-likes.entity").CommentLike[];
            ratings: import("../../entities/course-ratings.entity").CourseRating[];
            activity_logs: import("../../entities/user-activity-logs.entity").UserActivityLog[];
        };
    }>;
    getUserActivity(id: number, days?: number): Promise<{
        success: boolean;
        data: {
            period: string;
            submissions: {
                date: any;
                total: number;
                accepted: number;
            }[];
            xpEarned: {
                date: any;
                xp: number;
            }[];
        };
    }>;
    getUserProgress(id: number): Promise<{
        success: boolean;
        data: import("../../entities/user-path-progress.entity").UserPathProgress[];
    }>;
    updateUser(id: number, updateData: any): Promise<{
        success: boolean;
        message: string;
    }>;
    updateUserRole(id: number, role: string): Promise<{
        success: boolean;
        message: string;
    }>;
    updateUserStatus(id: number, isActive: boolean): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteUser(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    resetUserPassword(id: number): Promise<{
        success: boolean;
        message: string;
        tempPassword: string;
    }>;
}
