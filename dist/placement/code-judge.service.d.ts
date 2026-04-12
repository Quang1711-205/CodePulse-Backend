import { ConfigService } from '@nestjs/config';
export interface JudgeTestResult {
    test_number: number;
    status: 'passed' | 'wrong_answer' | 'timeout' | 'runtime_error';
    execution_time_ms: number;
    passed: boolean;
}
export interface JudgeDetailedLog {
    test_number: number;
    is_sample: boolean;
    status: string;
    input?: string;
    expected?: string;
    actual?: string;
    error?: string;
    execution_time_ms: number;
}
export interface JudgeVerdict {
    success: boolean;
    verdict: 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'time_limit';
    passed_tests: number;
    total_tests: number;
    pass_percentage: number;
    execution_time_ms: number;
    test_results: JudgeTestResult[];
    detailed_logs: JudgeDetailedLog[];
    compile_error?: string;
}
export declare class CodeJudgeService {
    private readonly config;
    private readonly logger;
    private readonly judgeUrl;
    constructor(config: ConfigService);
    judgeExercise(exerciseId: number, submittedCode: string, language: string, userId: number, authToken?: string): Promise<JudgeVerdict>;
    runCode(code: string, language: string, input?: string): Promise<{
        success: boolean;
        output: string;
        error?: string;
    }>;
    healthCheck(): Promise<boolean>;
}
