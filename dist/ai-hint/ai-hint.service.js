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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIHintService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const json5_1 = require("json5");
let AIHintService = class AIHintService {
    constructor(configService) {
        this.configService = configService;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
        this.apiKey = this.configService.get('GEMINI_API_KEY_BTECH_V1') || 'AIzaSyBJyb5uwNFMz3RUBoVo-mIdQ1Wh0xqyQag';
    }
    async generateNextStepsHint(exercise, currentCode, language, errorContext) {
        console.log('🔍 errorContext received:', errorContext ? {
            has_raw: !!errorContext.raw_error,
            has_ai: !!errorContext.ai_explanation,
            preview: errorContext.raw_error?.substring(0, 80),
        } : 'NULL');
        const errorSection = errorContext?.raw_error ? `
  **🚨 Lỗi phát sinh khi chạy code:**
  ${errorContext.ai_explanation
            ? `Hệ thống phân tích: ${errorContext.ai_explanation}`
            : `Thông báo lỗi gốc: ${errorContext.raw_error.substring(0, 400)}`}
  ` : '';
        const hasError = !!errorContext?.raw_error;
        const prompt = `
  Bạn là AI trợ giảng lập trình chuyên nghiệp. Phân tích code của học viên và đưa ra gợi ý cụ thể.

  **📝 Đề bài:** ${exercise.problem_description}
  **📥 Input format:** ${exercise.input_format}
  **📤 Output format:** ${exercise.output_format}
  **🔤 Ngôn ngữ:** ${language}

  **💻 Code hiện tại:**
  \`\`\`${language}
  ${currentCode || '// Chưa viết code'}
  \`\`\`
  ${errorSection}
  ${hasError ? `
  ⚠️ Học viên vừa chạy code và gặp lỗi. Hãy:
  1. Giải thích lỗi bằng tiếng Việt thân thiện (1-2 câu, như đang nói chuyện với học sinh)
  2. Hướng dẫn sửa lỗi đó theo từng bước nhỏ
  3. Sau khi sửa xong lỗi, gợi ý 2 bước tiếp theo để hoàn thiện bài
  ` : `
  ✅ Code chưa có lỗi runtime. Hãy:
  1. Nhận xét học viên đang làm đến đâu
  2. Gợi ý 2 bước tiếp theo để hoàn thiện bài
  `}

  Trả về JSON (CHỈ JSON, không thêm text):
  {
    "has_error": ${hasError},
    "current_status": "Học viên đang làm đến đâu, viết 1-2 câu",
    "error_explanation": ${hasError ? '"Giải thích lỗi bằng tiếng Việt thân thiện, 1-2 câu"' : 'null'},
    "fix_steps": ${hasError ? '[{"step": 1, "instruction": "...", "example": "đoạn code mẫu nếu cần hoặc null"}]' : 'null'},
    "next_step_1": {
      "title": "...",
      "description": "...",
      "hint": "..."
    },
    "next_step_2": {
      "title": "...",
      "description": "...",
      "hint": "..."
    },
    "encouragement": "Lời động viên ngắn gọn, ấm áp"
  }

  Lưu ý:
  - Dùng tiếng Việt thân thiện như đang dạy học sinh
  - fix_steps chỉ điền khi has_error = true, mỗi bước rõ ràng có thể làm ngay
  - next_step_1 và next_step_2 luôn có, là bước SAU KHI đã sửa lỗi
  `;
        try {
            console.log(`🔑 Using API key: ${this.apiKey?.substring(0, 15)}...`);
            console.log('📤 Calling Gemini for hint generation...');
            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    },
                }),
            });
            console.log(`📡 Response status: ${response.status}`);
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Gemini hint error:', response.status, errorText);
                if (response.status === 429) {
                    throw new common_1.HttpException('⏳ Gemini API đang quá tải. Vui lòng thử lại sau 30 giây.', common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                throw new common_1.HttpException('Không thể kết nối với Gemini AI', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            }
            const data = await response.json();
            const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!aiResponse)
                throw new Error('No text in Gemini response');
            console.log('📝 AI Response (first 500 chars):', aiResponse.substring(0, 500));
            let jsonText = aiResponse.trim();
            jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
            jsonText = jsonText.replace(/\/\/.*$/gm, '');
            jsonText = jsonText.replace(/\/\*[\s\S]*?\*\//g, '');
            const startIdx = jsonText.indexOf('{');
            if (startIdx === -1)
                throw new Error('No JSON object found in AI response');
            const rawJson = jsonText.substring(startIdx);
            console.log('📝 Raw JSON length:', rawJson.length, '| Last 50:', rawJson.slice(-50));
            let hint;
            let parsed = false;
            const attempts = [rawJson, rawJson + '}', rawJson + '}}', rawJson + '}}}'];
            for (const attempt of attempts) {
                try {
                    hint = json5_1.default.parse(attempt);
                    parsed = true;
                    console.log('✅ Parsed with JSON5');
                    break;
                }
                catch { }
            }
            if (!parsed) {
                console.warn('⚠️ JSON5 failed, trying manual extraction');
                hint = this.extractHintManually(rawJson);
                console.log('🔍 Extracted hint:', {
                    has_error: hint.has_error,
                    error_explanation: hint.error_explanation,
                    fix_steps_count: hint.fix_steps?.length,
                    has_next_step_1: !!hint.next_step_1?.title,
                    has_next_step_2: !!hint.next_step_2?.title,
                });
                console.log('✅ Extracted manually');
            }
            if (!hint || !hint.current_status || !hint.next_step_1 || !hint.next_step_2) {
                console.error('❌ Invalid hint structure:', hint);
                throw new Error('Invalid hint structure from AI');
            }
            console.log('✅ Valid hint generated, has_error:', hint.has_error);
            return hint;
        }
        catch (error) {
            console.error('💥 Gemini hint generation error:', error);
            if (error instanceof common_1.HttpException)
                throw error;
            console.log('🔄 Using fallback hint');
            return this.getFallbackHint(exercise, currentCode);
        }
    }
    extractHintManually(jsonText) {
        const extractStr = (pattern) => {
            const match = jsonText.match(pattern);
            return match
                ? match[1]
                    .replace(/\\n/g, '\n')
                    .replace(/\\"/g, '"')
                    .replace(/\\`/g, '`')
                : '';
        };
        const extractBool = (key) => {
            const match = jsonText.match(new RegExp(`"${key}"\\s*:\\s*(true|false)`));
            return match ? match[1] === 'true' : false;
        };
        const extractFixSteps = () => {
            try {
                const match = jsonText.match(/"fix_steps"\s*:\s*(\[[\s\S]*?\])\s*,\s*"next_step/);
                if (!match)
                    return [];
                return json5_1.default.parse(match[1]);
            }
            catch {
                const steps = [];
                const stepPattern = /"step"\s*:\s*(\d+)[\s\S]*?"instruction"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
                let m;
                while ((m = stepPattern.exec(jsonText)) !== null) {
                    steps.push({ step: Number(m[1]), instruction: m[2].replace(/\\"/g, '"') });
                }
                return steps;
            }
        };
        return {
            has_error: extractBool('has_error'),
            current_status: extractStr(/"current_status"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            error_explanation: extractStr(/"error_explanation"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            fix_steps: extractFixSteps(),
            next_step_1: {
                title: extractStr(/"next_step_1"[\s\S]*?"title"\s*:\s*"((?:[^"\\]|\\.)*)"/),
                description: extractStr(/"next_step_1"[\s\S]*?"description"\s*:\s*"((?:[^"\\]|\\.)*)"/),
                hint: extractStr(/"next_step_1"[\s\S]*?"hint"\s*:\s*"((?:[^"\\]|\\.)*)"/)
            },
            next_step_2: {
                title: extractStr(/"next_step_2"[\s\S]*?"title"\s*:\s*"((?:[^"\\]|\\.)*)"/),
                description: extractStr(/"next_step_2"[\s\S]*?"description"\s*:\s*"((?:[^"\\]|\\.)*)"/),
                hint: extractStr(/"next_step_2"[\s\S]*?"hint"\s*:\s*"((?:[^"\\]|\\.)*)"/)
            },
            encouragement: extractStr(/"encouragement"\s*:\s*"((?:[^"\\]|\\.)*)"/)
        };
    }
    getFallbackHint(exercise, currentCode) {
        const hasCode = currentCode && currentCode.trim().length > 0;
        return {
            current_status: hasCode
                ? 'Bạn đã bắt đầu viết code. Hãy tiếp tục phát triển logic của mình!'
                : 'Bạn chưa bắt đầu viết code. Đừng lo, hãy bắt đầu từng bước một!',
            next_step_1: {
                title: '📖 Đọc kỹ đề bài',
                description: 'Hiểu rõ input, output và yêu cầu của bài toán',
                hint: `Input: ${exercise.input_format || 'Xem đề bài'}\nOutput: ${exercise.output_format || 'Xem đề bài'}`,
            },
            next_step_2: {
                title: '✏️ Viết pseudocode',
                description: 'Vạch ra các bước giải quyết bằng ngôn ngữ tự nhiên trước',
                hint: 'Ví dụ:\n1. Đọc input\n2. Xử lý dữ liệu\n3. In kết quả',
            },
            encouragement: '💪 Bạn làm được! Hãy từ từ và kiên trì nhé!',
        };
    }
};
exports.AIHintService = AIHintService;
exports.AIHintService = AIHintService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AIHintService);
//# sourceMappingURL=ai-hint.service.js.map