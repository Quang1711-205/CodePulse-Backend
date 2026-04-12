import { IsInt, IsEnum, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

// ── Trigger types — mỗi loại có mức update khác nhau ────────────────────────
export enum RoadmapUpdateTrigger {
  EXERCISE_SUBMIT  = 'exercise_submit',  // nhẹ  — update skill score topic
  SECTION_COMPLETE = 'section_complete', // trung bình — update status section đó
  ASSESSMENT       = 'assessment',       // mạnh — rebuild toàn bộ roadmap
  WEEKLY_REFRESH   = 'weekly_refresh',   // refresh — re-evaluate skill cũ
}

// ── Query GET /learning-path/:courseId?userId=x ──────────────────────────────
export class GetLearningPathDto {
  @IsInt()
  @Type(() => Number)
  user_id: number;
}

// ── Body POST /learning-path/:courseId/update-roadmap ───────────────────────
// Gọi khi cần trigger adaptive update
export class UpdateRoadmapDto {
  @IsInt()
  user_id: number;

  @IsEnum(RoadmapUpdateTrigger)
  trigger: RoadmapUpdateTrigger;

  // Với trigger = exercise_submit
  @IsOptional() @IsInt()
  exercise_id?: number;

  @IsOptional() @IsNumber()
  @Min(0) @Max(100)
  exercise_score?: number; // pass_percentage từ judge

  @IsOptional()
  topic_tag?: string;

  // Với trigger = section_complete
  @IsOptional() @IsInt()
  section_id?: number;

  @IsOptional() @IsNumber()
  @Min(0) @Max(100)
  section_score?: number; // điểm trung bình bài tập trong section

  // Với trigger = assessment → dùng result_id từ PlacementModule
  @IsOptional() @IsInt()
  assessment_result_id?: number;
}

// ── Body POST /learning-path/:courseId/next ──────────────────────────────────
// Lấy gợi ý bài tiếp theo
export class GetNextDto {
  @IsInt()
  @Type(() => Number)
  user_id: number;

  @IsOptional() @IsInt()
  @Type(() => Number)
  current_section_id?: number;

  @IsOptional() @IsInt()
  @Type(() => Number)
  current_lesson_id?: number;
}