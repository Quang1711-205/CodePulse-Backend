import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import JSON5 from 'json5'; // ✅ IMPORT JSON5

@Injectable()
export class AIHintService {
  private readonly apiKey: string;
  private readonly apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GEMINI_API_KEY_BTECH_V1') || 'AIzaSyBJyb5uwNFMz3RUBoVo-mIdQ1Wh0xqyQag';
  }

//   async generateNextStepsHint(
//     exercise: any,
//     currentCode: string,
//     language: string,
//     errorContext?: { raw_error: string; ai_explanation: string | null },
//   ): Promise<any> {
//     // ✅ Build error section động — chỉ xuất hiện khi có lỗi
//     const errorSection = errorContext?.raw_error ? `
// **🚨 Lỗi phát sinh khi chạy code:**
// ${errorContext.ai_explanation
//     ? `Hệ thống phân tích: ${errorContext.ai_explanation}`
//     : `Thông báo lỗi gốc: ${errorContext.raw_error.substring(0, 400)}`
// }
// ` : '';

//     const hasError = !!errorContext?.raw_error;

//     const prompt = `
// Bạn là AI trợ giảng lập trình chuyên nghiệp. Phân tích code của học viên và đưa ra gợi ý cụ thể.

// **📝 Đề bài:** ${exercise.problem_description}
// **📥 Input format:** ${exercise.input_format}
// **📤 Output format:** ${exercise.output_format}
// **🔤 Ngôn ngữ:** ${language}

// **💻 Code hiện tại:**
// \`\`\`${language}
// ${currentCode || '// Chưa viết code'}
// \`\`\`
// ${errorSection}

// ${hasError ? `
// ⚠️ Học viên vừa chạy code và gặp lỗi. Hãy:
// 1. Giải thích lỗi bằng tiếng Việt thân thiện (1-2 câu, như đang nói chuyện với học sinh)
// 2. Hướng dẫn sửa lỗi đó theo từng bước nhỏ
// 3. Sau khi sửa xong lỗi, gợi ý 2 bước tiếp theo để hoàn thiện bài
// ` : `
// ✅ Code chưa có lỗi runtime. Hãy:
// 1. Nhận xét học viên đang làm đến đâu
// 2. Gợi ý 2 bước tiếp theo để hoàn thiện bài
// `}

// Trả về JSON (CHỈ JSON, không thêm text):
// {
//   "has_error": ${hasError},
//   "current_status": "Học viên đang làm đến đâu, viết 1-2 câu",
//   "error_explanation": ${hasError ? '"Giải thích lỗi bằng tiếng Việt thân thiện, 1-2 câu"' : 'null'},
//   "fix_steps": ${hasError ? '[{"step": 1, "instruction": "...", "example": "đoạn code mẫu nếu cần hoặc null"}]' : 'null'},
//   "next_step_1": {
//     "title": "...",
//     "description": "...",
//     "hint": "..."
//   },
//   "next_step_2": {
//     "title": "...",
//     "description": "...",
//     "hint": "..."
//   },
//   "encouragement": "Lời động viên ngắn gọn, ấm áp"
// }

// Lưu ý quan trọng:
// - Dùng tiếng Việt thân thiện như đang dạy học sinh
// - fix_steps chỉ điền khi has_error = true, mỗi bước rõ ràng có thể làm ngay
// - next_step_1 và next_step_2 luôn có, là bước SAU KHI đã sửa lỗi
// `;

//     try {
//       console.log(`🔑 Using API key: ${this.apiKey?.substring(0, 15)}...`);
//       console.log('📤 Calling Gemini for hint generation...');

//       const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           contents: [
//             {
//               parts: [{ text: prompt }],
//             },
//           ],
//           generationConfig: {
//             temperature: 0.7,
//             topK: 40,
//             topP: 0.95,
//             maxOutputTokens: 2048,
//             responseMimeType: 'application/json',
//           },
//         }),
//       });

//       console.log(`📡 Response status: ${response.status}`);

//       if (!response.ok) {
//         const errorText = await response.text();
//         console.error('❌ Gemini hint error:', response.status, errorText);

//         if (response.status === 429) {
//           throw new HttpException(
//             '⏳ Gemini API đang quá tải. Vui lòng thử lại sau 30 giây.',
//             HttpStatus.TOO_MANY_REQUESTS,
//           );
//         }

//         throw new HttpException(
//           'Không thể kết nối với Gemini AI',
//           HttpStatus.SERVICE_UNAVAILABLE,
//         );
//       }

//       const data = await response.json();
//       console.log('✅ Gemini response received');

//       const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

//       if (!aiResponse) {
//         throw new Error('No text in Gemini response');
//       }

//       console.log('📝 AI Response (first 500 chars):', aiResponse.substring(0, 500));

//       // ✅ BƯỚC 1: Loại bỏ markdown backticks
//       let jsonText = aiResponse.trim();
//       jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');

//       // ✅ BƯỚC 2: Loại bỏ comments
//       jsonText = jsonText.replace(/\/\/.*$/gm, '');
//       jsonText = jsonText.replace(/\/\*[\s\S]*?\*\//g, '');

//       // ✅ BƯỚC 3: Extract JSON object
//       const jsonMatch = jsonText.match(/\{[\s\S]*\}/);

//       if (!jsonMatch) {
//         console.error('❌ No JSON found in response');
//         throw new Error('No JSON object found in AI response');
//       }

//       let hint;
//       const rawJson = jsonMatch[0];

//       // ✅ BƯỚC 4: Thử JSON5 TRƯỚC (linh hoạt nhất)
//       try {
//         hint = JSON5.parse(rawJson);
//         console.log('✅ Hint parsed successfully with JSON5');
//       } catch (json5Error) {
//         console.warn('⚠️ JSON5 parse failed, trying standard JSON.parse...');
        
//         // ✅ BƯỚC 5: Fallback - Clean và thử JSON.parse
//         try {
//           let cleanJson = rawJson
//             // Loại bỏ trailing commas
//             .replace(/,(\s*[}\]])/g, '$1')
//             // Loại bỏ control characters
//             .replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F\x7F]/g, '');

//           hint = JSON.parse(cleanJson);
//           console.log('✅ Hint parsed with standard JSON.parse after cleaning');
//         } catch (parseError) {
//           console.error('❌ All parsing methods failed');
//           console.error('Parse error:', parseError.message);
//           console.error('JSON snippet:', rawJson.substring(0, 300));
          
//           // ✅ BƯỚC 6: Manual extraction via regex (last resort)
//           try {
//             hint = this.extractHintManually(rawJson);
//             console.log('✅ Hint extracted manually');
//           } catch (extractError) {
//             console.error('❌ Manual extraction failed');
//             throw json5Error; // Throw original error
//           }
//         }
//       }

//       // ✅ Validate structure
//       if (!hint || !hint.current_status || !hint.next_step_1 || !hint.next_step_2) {
//         console.error('❌ Invalid hint structure:', hint);
//         throw new Error('Invalid hint structure from AI');
//       }

//       console.log('✅ Valid hint generated');
//       return hint;

//     } catch (error) {
//       console.error('💥 Gemini hint generation error:', error);

//       if (error instanceof HttpException) {
//         throw error;
//       }

//       // ✅ FALLBACK: Trả về hint mặc định
//       console.log('🔄 Using fallback hint');
//       return this.getFallbackHint(exercise, currentCode);
//     }
//   }

  async generateNextStepsHint(
    exercise: any,
    currentCode: string,
    language: string,
    errorContext?: { raw_error: string; ai_explanation: string | null },
  ): Promise<any> {

    console.log('🔍 errorContext received:', errorContext ? {
      has_raw   : !!errorContext.raw_error,
      has_ai    : !!errorContext.ai_explanation,
      preview   : errorContext.raw_error?.substring(0, 80),
    } : 'NULL');

    // Build error section — chỉ xuất hiện khi có lỗi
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
            temperature     : 0.7,
            topK            : 40,
            topP            : 0.95,
            maxOutputTokens : 2048,
            // responseMimeType: 'application/json',
          },
        }),
      });

      console.log(`📡 Response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Gemini hint error:', response.status, errorText);
        if (response.status === 429) {
          throw new HttpException(
            '⏳ Gemini API đang quá tải. Vui lòng thử lại sau 30 giây.',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
        throw new HttpException('Không thể kết nối với Gemini AI', HttpStatus.SERVICE_UNAVAILABLE);
      }

      const data       = await response.json();
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!aiResponse) throw new Error('No text in Gemini response');

      console.log('📝 AI Response (first 500 chars):', aiResponse.substring(0, 500));

      // BƯỚC 1: Strip markdown
      let jsonText = aiResponse.trim();
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');

      // BƯỚC 2: Strip comments
      jsonText = jsonText.replace(/\/\/.*$/gm, '');
      jsonText = jsonText.replace(/\/\*[\s\S]*?\*\//g, '');

      // BƯỚC 3: Lấy từ { đầu tiên — không cần } đóng
      const startIdx = jsonText.indexOf('{');
      if (startIdx === -1) throw new Error('No JSON object found in AI response');

      const rawJson = jsonText.substring(startIdx);
      console.log('📝 Raw JSON length:', rawJson.length, '| Last 50:', rawJson.slice(-50));

      // BƯỚC 4: Thử parse với attempts tự đóng ngoặc
      let hint;
      let parsed = false;
      const attempts = [rawJson, rawJson + '}', rawJson + '}}', rawJson + '}}}'];

      for (const attempt of attempts) {
        try {
          hint   = JSON5.parse(attempt);
          parsed = true;
          console.log('✅ Parsed with JSON5');
          break;
        } catch {}
      }

      // BƯỚC 5: Manual extraction nếu JSON5 thất bại
      if (!parsed) {
        console.warn('⚠️ JSON5 failed, trying manual extraction');
        hint = this.extractHintManually(rawJson);

        console.log('🔍 Extracted hint:', {
            has_error        : hint.has_error,
            error_explanation: hint.error_explanation,
            fix_steps_count  : hint.fix_steps?.length,
            has_next_step_1  : !!hint.next_step_1?.title,
            has_next_step_2  : !!hint.next_step_2?.title,
        });
        
        console.log('✅ Extracted manually');
      }

      // Validate
      if (!hint || !hint.current_status || !hint.next_step_1 || !hint.next_step_2) {
        console.error('❌ Invalid hint structure:', hint);
        throw new Error('Invalid hint structure from AI');
      }

      console.log('✅ Valid hint generated, has_error:', hint.has_error);
      return hint;

    } catch (error) {
      console.error('💥 Gemini hint generation error:', error);
      if (error instanceof HttpException) throw error;

      console.log('🔄 Using fallback hint');
      return this.getFallbackHint(exercise, currentCode);
    }
  }

  // ✅ HELPER: Manual extraction
private extractHintManually(jsonText: string): any {
    // Handle escaped chars trong value: \" `, \n, backtick
    const extractStr = (pattern: RegExp): string => {
        const match = jsonText.match(pattern);
        return match
            ? match[1]
                .replace(/\\n/g, '\n')
                .replace(/\\"/g, '"')
                .replace(/\\`/g, '`')
            : '';
    };

    const extractBool = (key: string): boolean => {
        const match = jsonText.match(new RegExp(`"${key}"\\s*:\\s*(true|false)`));
        return match ? match[1] === 'true' : false;
    };

    const extractFixSteps = (): any[] => {
        try {
            // Lấy array fix_steps, dừng trước "next_step"
            const match = jsonText.match(/"fix_steps"\s*:\s*(\[[\s\S]*?\])\s*,\s*"next_step/);
            if (!match) return [];
            return JSON5.parse(match[1]);
        } catch {
            // Fallback: extract từng step bằng regex
            const steps: any[] = [];
            const stepPattern = /"step"\s*:\s*(\d+)[\s\S]*?"instruction"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
            let m;
            while ((m = stepPattern.exec(jsonText)) !== null) {
                steps.push({ step: Number(m[1]), instruction: m[2].replace(/\\"/g, '"') });
            }
            return steps;
        }
    };

    return {
        has_error        : extractBool('has_error'),
        current_status   : extractStr(/"current_status"\s*:\s*"((?:[^"\\]|\\.)*)"/),
        error_explanation: extractStr(/"error_explanation"\s*:\s*"((?:[^"\\]|\\.)*)"/),
        fix_steps        : extractFixSteps(),
        next_step_1: {
            title      : extractStr(/"next_step_1"[\s\S]*?"title"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            description: extractStr(/"next_step_1"[\s\S]*?"description"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            hint       : extractStr(/"next_step_1"[\s\S]*?"hint"\s*:\s*"((?:[^"\\]|\\.)*)"/)
        },
        next_step_2: {
            title      : extractStr(/"next_step_2"[\s\S]*?"title"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            description: extractStr(/"next_step_2"[\s\S]*?"description"\s*:\s*"((?:[^"\\]|\\.)*)"/),
            hint       : extractStr(/"next_step_2"[\s\S]*?"hint"\s*:\s*"((?:[^"\\]|\\.)*)"/)
        },
        encouragement: extractStr(/"encouragement"\s*:\s*"((?:[^"\\]|\\.)*)"/)
    };
}

  // ✅ HELPER: Fallback hint
  private getFallbackHint(exercise: any, currentCode: string): any {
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
}