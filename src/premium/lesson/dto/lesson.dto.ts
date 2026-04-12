// src/lesson/dto/lesson.dto.ts

import {
  IsInt, IsString, IsOptional, IsEnum, IsBoolean, Min, Max, IsObject,
} from 'class-validator';

export class GetLessonQueryDto {
  @IsInt()
  userId: number;
}

export class MarkViewedDto {
  @IsInt()
  user_id: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  time_spent_min?: number;
}

export class CompleteLessonDto {
  @IsInt()
  user_id: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  time_spent_min?: number;
}

export class MarkExerciseCompletedDto {
  @IsInt()
  user_id: number;

  @IsInt()
  exercise_id: number;

  @IsString()
  submitted_code: string;

  @IsString()
  language: string;

  @IsInt()
  @Min(0) @Max(100)
  pass_percentage: number;

  @IsInt()
  test_cases_passed: number;

  @IsInt()
  total_test_cases: number;

  @IsOptional()
  @IsInt()
  execution_time_ms?: number;

  @IsOptional()
  @IsInt()
  memory_used_mb?: number;

  // ✅ THÊM MỚI — Gemini AI feedback từ Express Judge gửi về
  @IsOptional()
  @IsObject()
  ai_feedback?: {
    evaluation        : string;
    strengths         : string[];
    improvements      : string[];
    code_quality_score: number;
  };

  // ✅ THÊM MỚI — thời gian làm bài (Express Judge có thể tính hoặc frontend tính)
  @IsOptional()
  @IsInt()
  @Min(0)
  time_spent_min?: number;
}

export class RunCodeDto {
  @IsInt()
  user_id: number;

  @IsInt()
  exercise_id: number;

  @IsString()
  code: string;

  @IsString()
  language: string;

  @IsOptional()
  @IsString()
  input?: string;
}

export class SubmitExerciseDto {
  @IsInt()
  user_id: number;

  @IsInt()
  exercise_id: number;

  @IsString()
  submitted_code: string;

  @IsString()
  language: string;
}