import { IsInt, IsString, IsOptional, IsIn, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class KnowledgeAnswerDto {
  @IsString()
  value_key: string;

  @IsString()
  @IsIn(['skip', 'focus', 'normal'])
  roadmap_action: 'skip' | 'focus' | 'normal';
}

export class SubmitOnboardingDto {
  @IsInt()
  user_id: number;

  @IsOptional()
  @IsString()
  goal: string;

  @IsOptional()
  @IsString()
  time: string;

  @IsOptional()
  @IsString()
  style: string;

  // THÊM MỚI
  @IsOptional()
  knowledge?: Record<string, { value_key: string; roadmap_action: string }>;

  // GIỮ LẠI optional để không break nếu còn chỗ nào dùng
  @IsOptional() 
  @IsString()
  level?: string;

  @IsOptional() @IsArray() @IsString({ each: true })
  focus?: string[];
}

// ── GET /onboarding/:courseId/roadmap response shape ──────────
export class RoadmapSectionDto {
  section_id     : number;
  section_name   : string;
  topic_tag      : string;
  display_order  : number;
  initial_status : string; // "focus" | "normal" | "skip"
  current_status : string;
  estimated_hours: number | null;
  is_focus       : boolean; // shorthand: user chọn topic này
}