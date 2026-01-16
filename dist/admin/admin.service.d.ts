import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
export declare class AdminService {
    private userRepository;
    private learningPathRepository;
    private exerciseRepository;
    private submissionRepository;
    constructor(userRepository: Repository<User>, learningPathRepository: Repository<LearningPath>, exerciseRepository: Repository<Exercise>, submissionRepository: Repository<ExerciseSubmission>);
    getAdminDashboard(): Promise<{
        success: boolean;
        data: {
            overview: {
                totalUsers: number;
                activeUsers: number;
                totalCourses: number;
                totalExercises: number;
                totalSubmissions: number;
                todaySubmissions: number;
            };
            timestamp: Date;
        };
    }>;
}
