import {
  IsInt, IsArray, ArrayNotEmpty, ValidateNested,
  IsString, IsNotEmpty, IsOptional, Min, Max, IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

// ─── Một câu trả lời của user ────────────────────────────────────────────────
export class QuestionAnswerDto {
  /** ID của exercise/câu hỏi trong placement test */
  @IsInt()
  exercise_id: number;

  /**
   * Với bài code (assessment exercise): truyền submitted_code
   * Với câu trắc nghiệm MCQ (nếu sau này thêm): truyền option_key
   */
  @IsString()
  @IsNotEmpty()
  submitted_code: string;

  /** Thời gian user dành cho câu này (giây) */
  @IsOptional()
  @IsInt()
  @Min(0)
  time_spent_sec?: number;
}

// ─── Body POST /placement/:courseId/submit ───────────────────────────────────
export class SubmitPlacementDto {
  @IsInt()
  user_id: number;

  @IsInt()
  assessment_id: number;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerDto)
  answers: QuestionAnswerDto[];

  /** Tổng thời gian làm bài (giây) */
  @IsOptional()
  @IsInt()
  @Min(0)
  total_time_sec?: number;
}

// ─── Body POST /placement/:courseId/skip ─────────────────────────────────────
// User bỏ qua placement test, giữ roadmap từ onboarding quiz
export class SkipPlacementDto {
  @IsInt()
  user_id: number;
}

// ─── Query GET /placement/:courseId/result?userId=x&resultId=y ───────────────
export class GetResultQueryDto {
  @IsInt()
  @Type(() => Number)
  user_id: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  result_id?: number; // nếu không truyền → lấy result mới nhất
}