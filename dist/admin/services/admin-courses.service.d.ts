import { Repository } from 'typeorm';
import { LearningPath } from 'src/entities/learning-path.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
export declare class AdminCoursesService {
    private learningPathRepository;
    private pathSectionRepository;
    private lessonRepository;
    private pathProgressRepository;
    constructor(learningPathRepository: Repository<LearningPath>, pathSectionRepository: Repository<PathSection>, lessonRepository: Repository<Lesson>, pathProgressRepository: Repository<UserPathProgress>);
    getAllCourses(page: number, limit: number, difficulty?: string, status?: string): Promise<{
        success: boolean;
        data: {
            pathId: number;
            pathName: string;
            description: string;
            difficultyLevel: "beginner" | "intermediate" | "advanced";
            estimatedHours: number;
            isActive: boolean;
            totalSections: number;
            totalLessons: number;
            enrolledUsers: number;
            completedUsers: number;
            completionRate: string | number;
            createdAt: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getCourseDetail(pathId: number): Promise<{
        success: boolean;
        data: {
            sections: {
                lessons: Lesson[];
                section_id: number;
                path_id: number;
                section_name: string;
                description: string;
                display_order: number;
                is_active: boolean;
                created_at: Date;
                path: LearningPath;
                assessments: import("../../entities/comprehensive-assessments.entity").ComprehensiveAssessment[];
                user_progresses: import("../../entities/user-section-progress.entity").UserSectionProgress[];
                challenges: import("../../entities/challenges.entity").Challenge[];
                knowledge_bases: import("../../entities/chatbot-knowledge-base.entity").ChatbotKnowledgeBase[];
            }[];
            path_id: number;
            path_name: string;
            description: string;
            difficulty_level: "beginner" | "intermediate" | "advanced";
            estimated_hours: number;
            display_order: number;
            is_active: boolean;
            image_url: string;
            created_at: Date;
            updated_at: Date;
            user_progresses: UserPathProgress[];
            ratings: import("../../entities/course-ratings.entity").CourseRating[];
            users: import("../../entities/user.entity").User[];
        };
    }>;
    getCourseStatistics(pathId: number): Promise<{
        success: boolean;
        data: {
            enrollment: {
                total: number;
                completed: number;
                inProgress: number;
                dropoutRate: string | number;
            };
            performance: {
                averageCompletion: string;
                completionRate: string | number;
            };
            distribution: {
                range: any;
                count: number;
            }[];
        };
    }>;
    getCourseStudents(pathId: number, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            userId: number;
            username: string;
            fullName: string;
            completionPercentage: number;
            totalXpEarned: number;
            isCompleted: boolean;
            startedAt: Date;
            completedAt: Date;
            lastAccessedAt: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    createCourse(courseData: any): Promise<{
        success: boolean;
        message: string;
        data: LearningPath;
    }>;
    updateCourse(pathId: number, courseData: any): Promise<{
        success: boolean;
        message: string;
    }>;
    updateCourseStatus(pathId: number, isActive: boolean): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteCourse(pathId: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
