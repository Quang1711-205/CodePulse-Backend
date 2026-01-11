import { ConfigService } from '@nestjs/config';
export declare class GeminiAIService {
    private configService;
    private readonly apiKey;
    private readonly apiUrl;
    constructor(configService: ConfigService);
    evaluateCode(submittedCode: string, problemDescription: string, passPercentage: number): Promise<any>;
    getHint(exerciseId: string, currentCode: string, language: string): Promise<any>;
    generateNextStepsHint(exercise: any, currentCode: string, language: string): Promise<any>;
}
