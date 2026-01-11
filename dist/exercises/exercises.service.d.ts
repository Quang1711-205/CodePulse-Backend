import { Repository, DataSource } from 'typeorm';
import { MarkExerciseCompletedDto } from './dto/mark-completed.dto';
import { ExerciseDetailDto } from './dto/exercise-detail.dto';
import { CompletionResultDto } from './dto/completion-result.dto';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { User } from 'src/entities/user.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { UserLessonProgress } from 'src/entities/user-lesson-progress.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';
import { GeminiAIService } from './ai.service';
import { GetHintDto } from './dto/get-hint.dto';
import { UserProgressService } from '../user-progress/user-progress.service';
export declare class ExercisesService {
    private exerciseRepository;
    private submissionRepository;
    private userRepository;
    private stepRepository;
    private lessonProgressRepository;
    private xpTransactionRepository;
    private geminiAIService;
    private dataSource;
    private userProgressService;
    constructor(exerciseRepository: Repository<Exercise>, submissionRepository: Repository<ExerciseSubmission>, userRepository: Repository<User>, stepRepository: Repository<ExerciseStep>, lessonProgressRepository: Repository<UserLessonProgress>, xpTransactionRepository: Repository<XpTransaction>, geminiAIService: GeminiAIService, dataSource: DataSource, userProgressService: UserProgressService);
    getExerciseDetail(exerciseId: number, userId: number): Promise<ExerciseDetailDto>;
    markExerciseCompleted(userId: number, completedDto: MarkExerciseCompletedDto): Promise<CompletionResultDto>;
    getSubmissionHistory(userId: number, exerciseId: number): Promise<ExerciseSubmission[]>;
    generateHintForExercise(exerciseId: number, userId: number, hintDto: GetHintDto): Promise<any>;
}
