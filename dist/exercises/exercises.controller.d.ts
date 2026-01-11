import { ExercisesService } from './exercises.service';
import { MarkExerciseCompletedDto } from './dto/mark-completed.dto';
import { ExerciseDetailDto } from './dto/exercise-detail.dto';
import { CompletionResultDto } from './dto/completion-result.dto';
import { GetHintDto } from './dto/get-hint.dto';
export declare class ExercisesController {
    private readonly exercisesService;
    constructor(exercisesService: ExercisesService);
    getExerciseDetail(exerciseId: number, req: any): Promise<ExerciseDetailDto>;
    markExerciseCompleted(completedDto: MarkExerciseCompletedDto, req: any): Promise<CompletionResultDto>;
    getSubmissionHistory(exerciseId: number, req: any): Promise<import("../entities/exercise-submissions.entity").ExerciseSubmission[]>;
    getAIHint(exerciseId: number, hintDto: GetHintDto, req: any): Promise<any>;
}
