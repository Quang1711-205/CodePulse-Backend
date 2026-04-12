// src/modules/exercises/services/gemini-ai.service.ts
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GeminiAIService {
  private readonly apiKey: string;
  private readonly apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  constructor(private configService: ConfigService) {
    this.apiKey = 'AIzaSyC_AFqnRTXGKyoctm5A6VPcHtlppnrFKtI';
  }

//   async evaluateCode(
//     submittedCode: string,
//     problemDescription: string,
//     passPercentage: number,
//   ): Promise<any> {
//     const prompt = `
// Bạn là một chuyên gia đánh giá code. Hãy phân tích đoạn code sau và đưa ra nhận xét chi tiết.

// **Đề bài:**
// ${problemDescription}

// **Code đã submit (Pass rate: ${passPercentage}%):**
// \`\`\`
// ${submittedCode}
// \`\`\`

// Hãy đánh giá theo format JSON sau:
// {
//   "evaluation": "Tổng quan ngắn gọn về code (2-3 câu)",
//   "strengths": ["Điểm mạnh 1", "Điểm mạnh 2"],
//   "improvements": ["Điểm cần cải thiện 1", "Điểm cần cải thiện 2"],
//   "suggestions": ["Gợi ý cụ thể 1", "Gợi ý cụ thể 2"],
//   "code_quality_score": 8.5
// }

// Lưu ý:
// - Chỉ trả về JSON, không thêm text khác
// - evaluation: Đánh giá tổng quan (tiếng Việt)
// - strengths: Những điểm làm tốt
// - improvements: Những điểm cần cải thiện
// - suggestions: Gợi ý cụ thể để code tốt hơn
// - code_quality_score: Điểm từ 0-10
// `;

//     try {
//       const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           contents: [
//             {
//               parts: [
//                 {
//                   text: prompt,
//                 },
//               ],
//             },
//           ],
//           generationConfig: {
//             temperature: 0.7,
//             topK: 40,
//             topP: 0.95,
//             maxOutputTokens: 1024,
//           },
//         }),
//       });

//       if (!response.ok) {
//         throw new HttpException(
//           'Không thể kết nối với Gemini AI',
//           HttpStatus.SERVICE_UNAVAILABLE,
//         );
//       }

//       const data = await response.json();
//       const aiResponse = data.candidates[0].content.parts[0].text;

//       // Parse JSON từ response
//       const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
//       if (jsonMatch) {
//         return JSON.parse(jsonMatch[0]);
//       }

//       // Fallback nếu không parse được
//       return {
//         evaluation: 'Code hoạt động đúng yêu cầu',
//         strengths: ['Logic rõ ràng', 'Dễ đọc'],
//         improvements: ['Có thể tối ưu hơn'],
//         suggestions: ['Thử refactor code để clean hơn'],
//         code_quality_score: passPercentage / 10,
//       };
//     } catch (error) {
//       console.error('Gemini AI Error:', error);
      
//       // Fallback response
//       return {
//         evaluation: passPercentage >= 90 
//           ? 'Code của bạn hoạt động tốt! Tiếp tục phát huy.'
//           : 'Code đã pass test cases. Hãy xem xét các edge cases để cải thiện.',
//         strengths: ['Pass được các test cases cơ bản'],
//         improvements: ['Có thể cải thiện độ tối ưu'],
//         suggestions: ['Thử nghiệm với các test cases khác'],
//         code_quality_score: passPercentage / 10,
//       };
//     }
//   }

async evaluateCode(
  submittedCode: string,
  problemDescription: string,
  passPercentage: number,
): Promise<any> {
  const prompt = `
Bạn là mentor lập trình. Đánh giá code sau một cách NGẮN GỌN và XÂY DỰNG.

**Đề bài:** ${problemDescription}

**Code (Pass: ${passPercentage}%):**
\`\`\`
${submittedCode}
\`\`\`

Trả về JSON (CHỈ JSON, KHÔNG thêm text):
{
  "evaluation": "Đánh giá 2-3 câu về code",
  "strengths": ["Điểm mạnh 1", "Điểm mạnh 2", "Điểm mạnh của code"],
  "improvements": ["Cần cải thiện 1", "Cần cải thiện 2", "Code cần cải thiện điều gì"],
  "suggestions": ["Gợi ý cụ thể 1", "Gợi ý cụ thể 2"],
  "code_quality_score": 8.5
}

LƯU Ý:
- CHỈ JSON thuần, KHÔNG markdown
- Mỗi mảng 2-3 items
- Nếu pass < 70%: tập trung lỗi logic
- Nếu pass >= 70%: tập trung tối ưu
- Ngắn gọn, súc tích
`;

  try {
    const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024, // ✅ GIẢM XUỐNG 1024
        },
      }),
    });

    if (!response.ok) {
      throw new HttpException('Không thể kết nối Gemini AI', HttpStatus.SERVICE_UNAVAILABLE);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('❌ Invalid Gemini response structure');
      throw new Error('Invalid response structure');
    }

    const aiResponse = data.candidates[0].content.parts[0].text;
    console.log('🤖 Raw AI Response:', aiResponse);

    // ✅ PARSING - 3 METHODS
    let parsed = null;

    // Method 1: Remove markdown fence
    let cleanText = aiResponse.replace(/```(?:json)?\s*/g, '').replace(/```\s*/g, '').trim();
    
    // Method 2: Extract JSON object
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
        console.log('✅ Parsed successfully');
      } catch (e) {
        console.warn('⚠️ Parse failed:', e.message);
      }
    }

    // ✅ VALIDATE
    if (parsed) {
      const required = ['evaluation', 'strengths', 'improvements', 'suggestions', 'code_quality_score'];
      const missing = required.filter(f => !parsed[f]);
      
      if (missing.length > 0) {
        console.warn(`⚠️ Missing: ${missing.join(', ')}`);
        throw new Error('Missing fields');
      }

      // Ensure arrays
      ['strengths', 'improvements', 'suggestions'].forEach(field => {
        if (!Array.isArray(parsed[field])) {
          parsed[field] = [];
        }
      });

      console.log('✅ Validation passed');
      return parsed;
    }

    throw new Error('Cannot parse response');

  } catch (error) {
    console.error('❌ AI Error:', error.message);
    
    // ✅ FALLBACK
    return {
      evaluation: passPercentage >= 90 
        ? 'Code hoạt động tốt! Logic đúng, có thể cải thiện thêm về performance và clean code.'
        : passPercentage >= 70
        ? 'Code đã đúng hướng nhưng còn thiếu xử lý edge cases. Cần kiểm tra thêm các trường hợp đặc biệt.'
        : 'Code còn nhiều lỗi logic. Hãy đọc kỹ đề bài và test với nhiều input khác nhau.',
      
      strengths: passPercentage >= 70 
        ? [
            'Logic chính hoạt động đúng',
            'Code dễ đọc, cấu trúc rõ ràng'
          ]
        : [
            'Đã bắt đầu triển khai theo hướng đúng'
          ],
      
      improvements: passPercentage >= 70
        ? [
            'Thiếu xử lý edge cases (input rỗng, null)',
            'Có thể tối ưu thuật toán'
          ]
        : [
            'Logic chính còn sai',
            'Cần xử lý đúng các trường hợp đặc biệt'
          ],
      
      suggestions: passPercentage >= 70
        ? [
            'Thêm validation đầu vào',
            'Sử dụng cấu trúc dữ liệu phù hợp hơn'
          ]
        : [
            'Vẽ sơ đồ thuật toán trước khi code',
            'Chạy thử từng bước với input mẫu'
          ],
      
      code_quality_score: Math.max(5, Math.round(passPercentage / 10))
    };
  }
}

  /**
   * ✅ Gợi ý bước tiếp theo khi user gặp khó khăn
   */
  async getHint(
    exerciseId: string,
    currentCode: string,
    language: string,
  ): Promise<any> {
    const prompt = `
Bạn là một mentor lập trình. Học viên đang làm bài tập và cần gợi ý TỪNG BƯỚC.

**Code hiện tại (${language}):**
\`\`\`
${currentCode || '// Chưa có code'}
\`\`\`

Hãy trả về JSON:

{
  "current_status": "Nhận xét ngắn gọn về code hiện tại (1-2 câu)",
  "next_step_1": {
    "title": "Bước 1: Tên bước cần làm",
    "description": "Giải thích chi tiết bước này làm gì",
    "hint": "Gợi ý code cụ thể hoặc hướng dẫn"
  },
  "next_step_2": {
    "title": "Bước 2: Tên bước tiếp theo",
    "description": "Giải thích chi tiết",
    "hint": "Gợi ý cụ thể"
  },
  "encouragement": "Câu động viên tích cực"
}

**LƯU Ý:**
- KHÔNG đưa ra code hoàn chỉnh, chỉ gợi ý từng bước
- Gợi ý phải CỤ THỂ, dễ hiểu với người mới học
- Chỉ trả về JSON, không thêm text khác
`;

    try {
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokenens: 1024,
          },
        }),
      });

      if (!response.ok) {
        throw new HttpException('Không thể kết nối Gemini AI', HttpStatus.SERVICE_UNAVAILABLE);
      }

      const data = await response.json();
      const aiResponse = data.candidates[0].content.parts[0].text;

      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      throw new Error('Cannot parse AI response');

    } catch (error) {
      console.error('❌ Gemini AI Hint Error:', error);
      
      return {
        current_status: currentCode 
          ? 'Bạn đã bắt đầu viết code, tiếp tục phát triển thêm!'
          : 'Bạn chưa bắt đầu code. Hãy bắt đầu từ những bước đơn giản nhất!',
        next_step_1: {
          title: 'Đọc và phân tích đề bài',
          description: 'Đọc kỹ đề bài, xác định input, output và yêu cầu chính',
          hint: 'Viết comment trong code để ghi lại các bước cần làm'
        },
        next_step_2: {
          title: 'Bắt đầu với logic cơ bản',
          description: 'Viết code xử lý trường hợp đơn giản nhất trước',
          hint: 'Thử với một input mẫu để kiểm tra logic'
        },
        encouragement: 'Đừng nản chí! Mỗi dòng code bạn viết đều là một bước tiến!'
      };
    }
  }


  async generateNextStepsHint(
    exercise: any,
    currentCode: string,
    language: string,
  ): Promise<any> {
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
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1536, // Nhiều hơn một chút cho hint
          },
        }),
      });

      console.log(`📡 Response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Gemini hint error:', response.status, errorText);
        
        // ⏳ Xử lý rate limit (429)
        if (response.status === 429) {
          throw new HttpException(
            '⏳ Gemini API đang quá tải. Vui lòng thử lại sau 30 giây.',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
        
        throw new HttpException(
          'Không thể kết nối với Gemini AI',
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      const data = await response.json();
      console.log('✅ Gemini response received');
      
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!aiResponse) {
        throw new Error('No text in Gemini response');
      }

      console.log('📝 AI Response text:', aiResponse.substring(0, 200) + '...');

      // Parse JSON từ response (xử lý cả markdown)
      let jsonText = aiResponse.trim();
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
      
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const hint = JSON.parse(jsonMatch[0]);
        console.log('✅ Hint parsed successfully');
        return hint;
      }
    } catch (error) {
      console.error('💥 Gemini hint generation error:', error);
      
      // Nếu là HttpException (429, 503), throw lại để controller xử lý
      if (error instanceof HttpException) {
        throw error;
      }
    }
  }
}