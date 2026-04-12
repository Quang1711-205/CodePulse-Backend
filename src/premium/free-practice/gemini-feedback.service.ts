import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface GeminiFeedbackInput {
  title: string;          // Tên bài tập
  description: string;    // Đề bài (markdown) — cắt tối đa 800 ký tự
  submitted_code: string; // Code của user — cắt tối đa 2000 ký tự
  language: string;       // java | python | cpp | javascript
  verdict: string;        // accepted | wrong_answer | compile_error | ...
  pass_percentage: number;
}

export interface GeminiFeedback {
  strengths: string[];    // Điểm mạnh (max 3 bullet)
  improvements: string[]; // Cần cải thiện (max 3 bullet)
}

// ─── Prompt builder ───────────────────────────────────────────────────────────

/**
 * Prompt engineering principles:
 *  - System role ngắn, rõ nhiệm vụ
 *  - Cắt description + code để tránh tốn token thừa
 *  - Yêu cầu trả về JSON thuần, không markdown, không lời dẫn
 *  - Giới hạn cứng: tối đa 3 bullet mỗi mục, mỗi bullet ≤ 15 từ
 */
function buildPrompt(input: GeminiFeedbackInput): string {
  const desc = input.description.slice(0, 800).trim();
  const code = input.submitted_code.slice(0, 2000).trim();

  // ĐIỀU HƯỚNG AI DỰA TRÊN KẾT QUẢ (Cực kỳ quan trọng để feedback không bị lan man)
  const isSuccess = input.pass_percentage === 100;
  const focusInstruction = isSuccess
    ? "Focus on time/space complexity (Big O), clean code, naming conventions, and optimal language-specific features. Suggest refactoring if needed."
    : `Focus ONLY on identifying the bug. Why did it result in '${input.verdict}'? Point out logical flaws or unhandled edge cases.`;

  // Sử dụng cấu trúc [TAG] rõ ràng giúp AI parse context nhanh hơn, tốn ít token attention hơn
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

// ─── Service ──────────────────────────────────────────────────────────────────

@Injectable()
export class GeminiFeedbackService {
  private readonly logger = new Logger(GeminiFeedbackService.name);
  private readonly apiKey = process.env.GEMINI_API_KEY;
  private readonly endpoint =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  constructor(private readonly http: HttpService) {}

  /**
   * Gọi Gemini để lấy feedback. Trả về null nếu lỗi — không throw,
   * tránh block luồng submit/run chính.
   */
  // async getFeedback(input: GeminiFeedbackInput): Promise<GeminiFeedback | null> {
  //   if (!this.apiKey) {
  //     this.logger.warn('GEMINI_API_KEY not set — skipping AI feedback');
  //     return null;
  //   }

  //   const prompt = buildPrompt(input);

  //   try {
  //     const { data } = await firstValueFrom(
  //       this.http.post(
  //         `${this.endpoint}?key=${this.apiKey}`,
  //         {
  //           contents: [{ parts: [{ text: prompt }] }],
  //           generationConfig: {
  //             temperature: 0.3,      // Ổn định, ít sáng tạo cho code review
  //             maxOutputTokens: 1024,  // Đủ cho JSON nhỏ, tránh tốn token
  //             topP: 0.8,
  //           },
  //         },
  //         {
  //           headers: { 'Content-Type': 'application/json' },
  //           timeout: 10_000,
  //         },
  //       ),
  //     );

  //     const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  //     return this.parseResponse(raw);
  //   } catch (err) {
  //     this.logger.error('Gemini feedback error:', err.message);
  //     return null;
  //   }
  // }

    async getFeedback(input: GeminiFeedbackInput): Promise<GeminiFeedback | null> {
      if (!this.apiKey) {
        this.logger.warn('GEMINI_API_KEY not set — skipping AI feedback');
        return null;
      }

      const prompt = buildPrompt(input);

      // Schema bắt buộc để Gemini luôn nhả đúng cấu trúc (Tiết kiệm token prompt)
      const responseSchema = {
        type: "object",
        properties: {
          strengths: { type: "array", items: { type: "string" } },
          improvements: { type: "array", items: { type: "string" } }
        },
        required: ["strengths", "improvements"]
      };

      try {
        const { data } = await firstValueFrom(
          this.http.post(
            `${this.endpoint}?key=${this.apiKey}`,
            {
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.1,       // Giảm xuống 0.1 để AI nói thẳng, bớt sáng tạo/lan man
                maxOutputTokens: 1024,   // 1024 là đủ cho JSON schema này
                topP: 0.8,
                responseMimeType: "application/json", // QUAN TRỌNG: Ép Gemini trả JSON thuần
                responseSchema: responseSchema        // QUAN TRỌNG: Ép cấu trúc key
              },
            },
            {
              headers: { 'Content-Type': 'application/json' },
              timeout: 10_000,
            },
          ),
        );

        const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

        let parsed: any;

        try {
          parsed = JSON.parse(raw);
        } catch (err) {
          this.logger.warn('Invalid JSON from Gemini, attempting recovery...');
          
          // 🧠 fallback: extract JSON block
          const match = raw.match(/\{[\s\S]*\}/);

          if (!match) {
            this.logger.error('No JSON found in Gemini response:', raw);
            return null;
          }

          try {
            parsed = JSON.parse(match[0]);
          } catch (err2) {
            this.logger.error('JSON recovery failed:', match[0]);
            return null;
          }
        }
        
        return {
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
          improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
        };
      } catch (err) {
        this.logger.error(`Gemini feedback error: ${err.message}`, err.stack);
        return null;
      }
    }

  private parseResponse(raw: string): GeminiFeedback | null {
    try {
      // Strip markdown code fences nếu Gemini trả về ```json ... ```
      const clean = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);

      // Validate structure cơ bản
      if (!Array.isArray(parsed.strengths) || !Array.isArray(parsed.improvements)) {
        return null;
      }

      return {
        strengths:    parsed.strengths.slice(0, 3),
        improvements: parsed.improvements.slice(0, 3),
      };
    } catch {
      this.logger.warn('Failed to parse Gemini response:', raw.slice(0, 100));
      return null;
    }
  }
}