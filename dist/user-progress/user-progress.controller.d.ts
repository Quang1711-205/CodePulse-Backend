import { UserProgressService } from './user-progress.service';
import { CourseCardDto } from './dto/course-card.dto';
import { CourseDetailProgressDto } from './dto/course-detail.dto';
import { LessonDetailProgressDto } from './dto/lesson-detail.dto';
import { UpdateLessonProgressDto, StartLessonDto } from './dto/update-progress.dto';
export declare class UserProgressController {
    private readonly userProgressService;
    constructor(userProgressService: UserProgressService);
    private getUserId;
    getAllCoursesWithProgress(req: any): Promise<CourseCardDto[]>;
    getCourseDetailWithProgress(pathId: number, req: any): Promise<CourseDetailProgressDto>;
    getLessonDetailWithProgress(lessonId: number, req: any): Promise<LessonDetailProgressDto>;
    startLesson(dto: StartLessonDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLessonProgress(dto: UpdateLessonProgressDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
