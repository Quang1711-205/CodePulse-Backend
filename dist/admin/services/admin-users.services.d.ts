import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
export declare class AdminUsersService {
    private userRepository;
    private pathProgressRepository;
    private submissionRepository;
    private xpTransactionRepository;
    constructor(userRepository: Repository<User>, pathProgressRepository: Repository<UserPathProgress>, submissionRepository: Repository<ExerciseSubmission>, xpTransactionRepository: Repository<XpTransaction>);
    getAllUsers(page: number, limit: number, search?: string, role?: string, status?: string): Promise<{
        success: boolean;
        data: User[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUserDetail(userId: number): Promise<{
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
            submissions: ExerciseSubmission[];
            path_progresses: UserPathProgress[];
            section_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
            lesson_progresses: import("../../entities/user-lesson-progress.entity").UserLessonProgress[];
            exercise_submissions: ExerciseSubmission[];
            quiz_attempts: import("../../entities/review-quiz-attempts.entity").ReviewQuizAttempt[];
            assessment_attempts: import("../../entities/assessment-attempts.entity").AssessmentAttempt[];
            challenges: import("../../entities/user-challenges.entity").UserChallenge[];
            badges: import("../../entities/user-badges.entity").UserBadge[];
            streak: import("../../entities/user-streaks.entity").UserStreak;
            global_leaderboard: import("../../entities/global-leaderboard.entity").GlobalLeaderboard;
            weekly_leaderboards: import("../../entities/weekly-leaderboard.entity").WeeklyLeaderboard[];
            xp_transactions: XpTransaction[];
            chat_histories: import("../../entities/chat-history.entity").ChatHistory[];
            hint_usages: import("../../entities/hint-usage.entity").HintUsage[];
            comments: import("../../entities/exercise-comments.entity").ExerciseComment[];
            comment_likes: import("../../entities/comment-likes.entity").CommentLike[];
            ratings: import("../../entities/course-ratings.entity").CourseRating[];
            activity_logs: import("../../entities/user-activity-logs.entity").UserActivityLog[];
        };
    }>;
    getUserActivity(userId: number, days: number): Promise<{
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
    getUserProgress(userId: number): Promise<{
        success: boolean;
        data: UserPathProgress[];
    }>;
    updateUser(userId: number, updateData: any): Promise<{
        success: boolean;
        message: string;
    }>;
    updateUserRole(userId: number, role: string): Promise<{
        success: boolean;
        message: string;
    }>;
    updateUserStatus(userId: number, isActive: boolean): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteUser(userId: number): Promise<{
        success: boolean;
        message: string;
    }>;
    resetUserPassword(userId: number): Promise<{
        success: boolean;
        message: string;
        tempPassword: string;
    }>;
}
