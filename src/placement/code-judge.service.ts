import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// ─── Types mirror Express judge response ─────────────────────────────────────

export interface JudgeTestResult {
  test_number      : number;
  status           : 'passed' | 'wrong_answer' | 'timeout' | 'runtime_error';
  execution_time_ms: number;
  passed           : boolean;
}

export interface JudgeDetailedLog {
  test_number      : number;
  is_sample        : boolean;
  status           : string;
  input?           : string;
  expected?        : string;
  actual?          : string;
  error?           : string;
  execution_time_ms: number;
}

export interface JudgeVerdict {
  success          : boolean;
  verdict          : 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'time_limit';
  passed_tests     : number;
  total_tests      : number;
  pass_percentage  : number; // 0-100
  execution_time_ms: number;
  test_results     : JudgeTestResult[];
  detailed_logs    : JudgeDetailedLog[];
  compile_error?   : string;
}

// ─── Payload gửi tới Express /api/submit ─────────────────────────────────────

interface JudgeSubmitPayload {
  exercise_id    : number;
  submitted_code : string;
  language       : string;
  user_id        : number;
}

@Injectable()
export class CodeJudgeService {
  private readonly logger   = new Logger(CodeJudgeService.name);
  private readonly judgeUrl : string;

  constructor(private readonly config: ConfigService) {
    this.judgeUrl = config.get<string>('CODE_JUDGE_URL', 'http://localhost:3002');
  }

  // ══════════════════════════════════════════════════════════════════════
  // Gọi Express judge server để chấm 1 exercise
  // Tương đương POST /api/submit của Express
  // ══════════════════════════════════════════════════════════════════════
  async judgeExercise(
    exerciseId   : number,
    submittedCode: string,
    language     : string,
    userId       : number,
    authToken?   : string,
  ): Promise<JudgeVerdict> {
    const url     = `${this.judgeUrl}/api/submit-placement`;
    const payload : JudgeSubmitPayload = {
      exercise_id   : exerciseId,
      submitted_code: submittedCode,
      language,
      user_id       : userId,
    };

    this.logger.debug(
      `[judge] Calling Express judge: exercise_id=${exerciseId} lang=${language}`,
    );

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    let raw: any;
    try {
      const res = await fetch(url, {
        method : 'POST',
        headers,
        body   : JSON.stringify(payload),
        // Node 18+ fetch có AbortSignal.timeout()
        signal : AbortSignal.timeout(60_000), // tối đa 60s cho toàn bộ judge
      });

      raw = await res.json();
    } catch (err: any) {
      this.logger.error(`[judge] Cannot reach Express judge: ${err.message}`);
      throw new ServiceUnavailableException(
        'Compiler service không khả dụng. Vui lòng thử lại sau.',
      );
    }

    // ── Map Express response → JudgeVerdict ──────────────────────────
    // Express trả về: success, verdict, passedTests, totalTests,
    //                 pass_percentage, execution_time_ms, testResults,
    //                 detailedLogs, [error khi compile_error]

    // Compile error case
    if (raw.verdict === 'compile_error') {
      return {
        success          : false,
        verdict          : 'compile_error',
        passed_tests     : 0,
        total_tests      : raw.totalTests ?? 0,
        pass_percentage  : 0,
        execution_time_ms: 0,
        test_results     : [],
        detailed_logs    : [],
        compile_error    : raw.error ?? 'Lỗi biên dịch',
      };
    }

    // Normal case
    const verdict: JudgeVerdict['verdict'] =
      raw.verdict === 'accepted'     ? 'accepted'      :
      raw.verdict === 'wrong_answer' ? 'wrong_answer'  :
      raw.verdict === 'compile_error'? 'compile_error' :
      raw.verdict === 'time_limit'   ? 'time_limit'    : 'runtime_error';

    return {
      success          : raw.success === true,
      verdict,
      passed_tests     : raw.passed_tests      ?? 0,  // ← đổi từ raw.passedTests
      total_tests      : raw.total_tests       ?? 0,  // ← đổi từ raw.totalTests
      pass_percentage  : raw.pass_percentage   ?? 0,
      execution_time_ms: raw.execution_time_ms ?? 0,
      test_results     : raw.test_results      ?? [],  // ← đổi từ raw.testResults
      detailed_logs    : raw.detailed_logs     ?? [],  // ← đổi từ raw.detailedLogs
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // Run code (không chấm test case — chỉ chạy thử với custom input)
  // Dùng cho compiler playground trong bài học
  // ══════════════════════════════════════════════════════════════════════
  async runCode(
    code    : string,
    language: string,
    input   : string = '',
  ): Promise<{ success: boolean; output: string; error?: string }> {
    const url = `${this.judgeUrl}/api/compile`;

    let raw: any;
    try {
      const res = await fetch(url, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ code, language, input }),
        signal : AbortSignal.timeout(15_000),
      });
      raw = await res.json();
    } catch (err: any) {
      this.logger.error(`[judge] runCode failed: ${err.message}`);
      throw new ServiceUnavailableException('Compiler service không khả dụng');
    }

    return {
      success: raw.success === true,
      output : raw.output  ?? '',
      error  : raw.error,
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // Health check judge server
  // ══════════════════════════════════════════════════════════════════════
  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${this.judgeUrl}/api/health`, {
        signal: AbortSignal.timeout(3_000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}