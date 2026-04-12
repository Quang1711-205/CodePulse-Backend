"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CodeJudgeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeJudgeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let CodeJudgeService = CodeJudgeService_1 = class CodeJudgeService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(CodeJudgeService_1.name);
        this.judgeUrl = config.get('CODE_JUDGE_URL', 'http://localhost:3002');
    }
    async judgeExercise(exerciseId, submittedCode, language, userId, authToken) {
        const url = `${this.judgeUrl}/api/submit-placement`;
        const payload = {
            exercise_id: exerciseId,
            submitted_code: submittedCode,
            language,
            user_id: userId,
        };
        this.logger.debug(`[judge] Calling Express judge: exercise_id=${exerciseId} lang=${language}`);
        const headers = {
            'Content-Type': 'application/json',
        };
        if (authToken)
            headers['Authorization'] = `Bearer ${authToken}`;
        let raw;
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(60_000),
            });
            raw = await res.json();
        }
        catch (err) {
            this.logger.error(`[judge] Cannot reach Express judge: ${err.message}`);
            throw new common_1.ServiceUnavailableException('Compiler service không khả dụng. Vui lòng thử lại sau.');
        }
        if (raw.verdict === 'compile_error') {
            return {
                success: false,
                verdict: 'compile_error',
                passed_tests: 0,
                total_tests: raw.totalTests ?? 0,
                pass_percentage: 0,
                execution_time_ms: 0,
                test_results: [],
                detailed_logs: [],
                compile_error: raw.error ?? 'Lỗi biên dịch',
            };
        }
        const verdict = raw.verdict === 'accepted' ? 'accepted' :
            raw.verdict === 'wrong_answer' ? 'wrong_answer' :
                raw.verdict === 'compile_error' ? 'compile_error' :
                    raw.verdict === 'time_limit' ? 'time_limit' : 'runtime_error';
        return {
            success: raw.success === true,
            verdict,
            passed_tests: raw.passed_tests ?? 0,
            total_tests: raw.total_tests ?? 0,
            pass_percentage: raw.pass_percentage ?? 0,
            execution_time_ms: raw.execution_time_ms ?? 0,
            test_results: raw.test_results ?? [],
            detailed_logs: raw.detailed_logs ?? [],
        };
    }
    async runCode(code, language, input = '') {
        const url = `${this.judgeUrl}/api/compile`;
        let raw;
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, language, input }),
                signal: AbortSignal.timeout(15_000),
            });
            raw = await res.json();
        }
        catch (err) {
            this.logger.error(`[judge] runCode failed: ${err.message}`);
            throw new common_1.ServiceUnavailableException('Compiler service không khả dụng');
        }
        return {
            success: raw.success === true,
            output: raw.output ?? '',
            error: raw.error,
        };
    }
    async healthCheck() {
        try {
            const res = await fetch(`${this.judgeUrl}/api/health`, {
                signal: AbortSignal.timeout(3_000),
            });
            return res.ok;
        }
        catch {
            return false;
        }
    }
};
exports.CodeJudgeService = CodeJudgeService;
exports.CodeJudgeService = CodeJudgeService = CodeJudgeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], CodeJudgeService);
//# sourceMappingURL=code-judge.service.js.map