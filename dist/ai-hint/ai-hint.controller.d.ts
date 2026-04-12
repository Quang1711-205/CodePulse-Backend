import { Repository } from 'typeorm';
import { AIHintService } from './ai-hint.service';
import { Exercise } from 'src/entities/exercise.entity';
export declare class AIHintController {
    private readonly aiHintService;
    private exerciseRepository;
    constructor(aiHintService: AIHintService, exerciseRepository: Repository<Exercise>);
    generateHint(exerciseId: number, currentCode: string, language: string, errorContext?: {
        raw_error: string;
        ai_explanation: string | null;
    }): Promise<{
        success: boolean;
        data: any;
    }>;
}
