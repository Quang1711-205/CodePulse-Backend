import { Repository, DataSource } from 'typeorm';
import { LearningPath } from 'src/entities/learning-path.entity';
import { PathSection } from 'src/entities/path-sections.entity';
import { Lesson } from 'src/entities/lesson.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { UserSectionProgress } from 'src/entities/user-section-progress.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { User } from 'src/entities/user.entity';
import { CourseCardDto } from './dto/course-card.dto';
import { CourseDetailProgressDto } from './dto/course-detail.dto';
import { LessonDetailProgressDto } from './dto/lesson-detail.dto';
import { StartLessonDto } from './dto/update-progress.dto';
export declare class UserProgressService {
    private pathRepository;
    private sectionRepository;
    private lessonRepository;
    private exerciseRepository;
    private userPathProgressRepository;
    private userSectionProgressRepository;
    private userLessonProgressRepository;
    private submissionRepository;
    private userRepository;
    private dataSource;
    private readonly logger;
    constructor(pathRepository: Repository<LearningPath>, sectionRepository: Repository<PathSection>, lessonRepository: Repository<Lesson>, exerciseRepository: Repository<Exercise>, userPathProgressRepository: Repository<UserPathProgress>, userSectionProgressRepository: Repository<UserSectionProgress>, userLessonProgressRepository: Repository<UserLessonProgress>, submissionRepository: Repository<ExerciseSubmission>, userRepository: Repository<User>, dataSource: DataSource);
    getAllCoursesWithProgress(userId: number): Promise<CourseCardDto[]>;
    getCourseDetailWithProgress(userId: number, pathId: number): Promise<CourseDetailProgressDto>;
    getLessonDetailWithProgress(userId: number, lessonId: number): Promise<LessonDetailProgressDto>;
    startLesson(userId: number, dto: StartLessonDto): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLessonProgress(userId: number, dto: {
        lesson_id: number;
        theory_viewed?: boolean;
        quiz_completed?: boolean;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    private updateSectionProgress;
    private updatePathProgress;
    updateLessonProgressAfterSubmit(userId: number, lessonId: number, exerciseId: number, isAccepted: boolean): Promise<void>;
}
