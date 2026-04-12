import { HttpService } from '@nestjs/axios';
export interface GeminiFeedbackInput {
    title: string;
    description: string;
    submitted_code: string;
    language: string;
    verdict: string;
    pass_percentage: number;
}
export interface GeminiFeedback {
    strengths: string[];
    improvements: string[];
}
export declare class GeminiFeedbackService {
    private readonly http;
    private readonly logger;
    private readonly apiKey;
    private readonly endpoint;
    constructor(http: HttpService);
    getFeedback(input: GeminiFeedbackInput): Promise<GeminiFeedback | null>;
    private parseResponse;
}
