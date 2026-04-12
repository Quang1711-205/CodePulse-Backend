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
var GeminiFeedbackService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiFeedbackService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
function buildPrompt(input) {
    const desc = input.description.slice(0, 800).trim();
    const code = input.submitted_code.slice(0, 2000).trim();
    const isSuccess = input.pass_percentage === 100;
    const focusInstruction = isSuccess
        ? "Focus on time/space complexity (Big O), clean code, naming conventions, and optimal language-specific features. Suggest refactoring if needed."
        : `Focus ONLY on identifying the bug. Why did it result in '${input.verdict}'? Point out logical flaws or unhandled edge cases.`;
    return `Senior ${input.language} reviewer.

[CODE]
${code}

[TASK]
${focusInstruction}

[OUTPUT]
- Vietnamese
- JSON only
- Short phrases
- Max 2 strengths, 2 improvements
- Each <= 8 words
- No explanation`;
}
let GeminiFeedbackService = GeminiFeedbackService_1 = class GeminiFeedbackService {
    constructor(http) {
        this.http = http;
        this.logger = new common_1.Logger(GeminiFeedbackService_1.name);
        this.apiKey = process.env.GEMINI_API_KEY;
        this.endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    }
    async getFeedback(input) {
        if (!this.apiKey) {
            this.logger.warn('GEMINI_API_KEY not set — skipping AI feedback');
            return null;
        }
        const prompt = buildPrompt(input);
        const responseSchema = {
            type: "object",
            properties: {
                strengths: { type: "array", items: { type: "string" } },
                improvements: { type: "array", items: { type: "string" } }
            },
            required: ["strengths", "improvements"]
        };
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${this.endpoint}?key=${this.apiKey}`, {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 1024,
                    topP: 0.8,
                    responseMimeType: "application/json",
                    responseSchema: responseSchema
                },
            }, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10_000,
            }));
            const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            let parsed;
            try {
                parsed = JSON.parse(raw);
            }
            catch (err) {
                this.logger.warn('Invalid JSON from Gemini, attempting recovery...');
                const match = raw.match(/\{[\s\S]*\}/);
                if (!match) {
                    this.logger.error('No JSON found in Gemini response:', raw);
                    return null;
                }
                try {
                    parsed = JSON.parse(match[0]);
                }
                catch (err2) {
                    this.logger.error('JSON recovery failed:', match[0]);
                    return null;
                }
            }
            return {
                strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
                improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
            };
        }
        catch (err) {
            this.logger.error(`Gemini feedback error: ${err.message}`, err.stack);
            return null;
        }
    }
    parseResponse(raw) {
        try {
            const clean = raw.replace(/```json|```/g, '').trim();
            const parsed = JSON.parse(clean);
            if (!Array.isArray(parsed.strengths) || !Array.isArray(parsed.improvements)) {
                return null;
            }
            return {
                strengths: parsed.strengths.slice(0, 3),
                improvements: parsed.improvements.slice(0, 3),
            };
        }
        catch {
            this.logger.warn('Failed to parse Gemini response:', raw.slice(0, 100));
            return null;
        }
    }
};
exports.GeminiFeedbackService = GeminiFeedbackService;
exports.GeminiFeedbackService = GeminiFeedbackService = GeminiFeedbackService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], GeminiFeedbackService);
//# sourceMappingURL=gemini-feedback.service.js.map