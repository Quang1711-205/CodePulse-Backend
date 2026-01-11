import { ConfigService } from '@nestjs/config';
export declare class AIHintService {
    private configService;
    private readonly apiKey;
    private readonly apiUrl;
    constructor(configService: ConfigService);
    generateNextStepsHint(exercise: any, currentCode: string, language: string): Promise<any>;
}
