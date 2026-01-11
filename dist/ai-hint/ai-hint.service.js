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
let AIHintService = class AIHintService {
    constructor(configService) {
        this.configService = configService;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
        this.apiKey = this.configService.get('GEMINI_API_KEY') || 'AIzaSyC58MtJRmF9bf95JFc6avNrqfgdACvfqOE';
    }
    async generateNextStepsHint(exercise, currentCode, language) {
        const prompt = `
Bạn là AI trợ giảng lập trình chuyên nghiệp. Phân tích code của học viên và đưa ra gợi ý từng bước cụ thể.

**📝 Đề bài:**
${exercise.problem_description}

**📥 Input format:**
${exercise.input_format}

**📤 Output format:**
${exercise.output_format}

**🔤 Ngôn ngữ lập trình:** ${language}

**💻 Code hiện tại của học viên:**
\`\`\`${language}
${currentCode || '// Chưa viết code'}
\`\`\`

Hãy trả về JSON theo format sau (KHÔNG thêm markdown backticks):
{
  "current_status": "Mô tả ngắn gọn học viên đang làm đến đâu, còn thiếu gì",
  "next_step_1": {
    "title": "Tiêu đề bước 1",
    "description": "Mô tả chi tiết việc cần làm",
    "hint": "Gợi ý cụ thể, code snippet nếu cần"
  },
  "next_step_2": {
    "title": "Tiêu đề bước 2",
    "description": "Mô tả chi tiết việc cần làm",
    "hint": "Gợi ý cụ thể, code snippet nếu cần"
  },
  "encouragement": "Lời động viên ngắn gọn"
}

Lưu ý:
- Phân tích code hiện tại và đưa ra 2 bước tiếp theo CỤ THỂ
- Gợi ý phải thực tế, có thể áp dụng ngay
- Không đưa ra toàn bộ solution, chỉ hướng dẫn từng bước
- Dùng tiếng Việt thân thiện
`;
        try {
            console.log(`🔑 Using API key: ${this.apiKey?.substring(0, 15)}...`);
            console.log('📤 Calling Gemini for hint generation...');
            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }],
                        },
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1536,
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
            console.log('✅ Gemini response received');
            const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!aiResponse) {
                throw new Error('No text in Gemini response');
            }
            console.log('📝 AI Response preview:', aiResponse.substring(0, 200) + '...');
            let jsonText = aiResponse.trim();
            jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
            const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const hint = JSON.parse(jsonMatch[0]);
                console.log('✅ Hint parsed successfully');
                return hint;
            }
            throw new Error('Could not parse JSON from AI response');
        }
        catch (error) {
            console.error('💥 Gemini hint generation error:', error);
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            const hasCode = currentCode && currentCode.trim().length > 0;
            return {
                current_status: hasCode
                    ? 'Bạn đã bắt đầu viết code. Hãy tiếp tục phát triển logic của mình!'
                    : 'Bạn chưa bắt đầu viết code. Đừng lo, hãy bắt đầu từng bước một!',
                next_step_1: {
                    title: '📖 Đọc kỹ đề bài',
                    description: 'Hiểu rõ input, output và yêu cầu của bài toán',
                    hint: `Input: ${exercise.input_format}\nOutput: ${exercise.output_format}`,
                },
                next_step_2: {
                    title: '✏️ Viết pseudocode',
                    description: 'Vạch ra các bước giải quyết bằng ngôn ngữ tự nhiên trước',
                    hint: 'Ví dụ: 1. Đọc input\n2. Xử lý dữ liệu\n3. In kết quả',
                },
                encouragement: '💪 Bạn làm được! Hãy từ từ và kiên trì nhé!',
            };
        }
    }
};
exports.AIHintService = AIHintService;
exports.AIHintService = AIHintService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AIHintService);
//# sourceMappingURL=ai-hint.service.js.map