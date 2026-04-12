import {
  IsOptional, IsEnum, IsInt, IsString, Min, Max, IsIn,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';

// ─── Filter / List ───────────────────────────────────────────────────────────

export class FilterExercisesDto {
  @ApiPropertyOptional({ description: 'Filter by difficulty', enum: ['easy', 'medium', 'hard'] })
  @IsOptional()
  @IsEnum(['easy', 'medium', 'hard'])
  difficulty?: 'easy' | 'medium' | 'hard';

  @ApiPropertyOptional({ description: 'Filter by course_id' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  course_id?: number;

  @ApiPropertyOptional({ description: 'Filter by topic_tag (e.g. oop, ds_algo, collection)' })
  @IsOptional()
  @IsString()
  topic_tag?: string;

  /**
   * User-facing exercise status filter.
   * Requires user_id to be provided (via JWT or query param in dev mode).
   */
  @ApiPropertyOptional({
    description: 'Filter by user completion status',
    enum: ['not_started', 'in_progress', 'completed'],
  })
  @IsOptional()
  @IsEnum(['not_started', 'in_progress', 'completed'])
  status?: 'not_started' | 'in_progress' | 'completed';

  @ApiPropertyOptional({ description: 'Filter by exercise_type', enum: ['free_practice', 'challenge'] })
  @IsOptional()
  @IsIn(['free_practice', 'challenge'])
  exercise_type?: string;

  @ApiPropertyOptional({ description: 'Search keyword (title match)' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: 'Page number (1-based)', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    enum: ['display_order', 'difficulty', 'xp_reward', 'created_at'],
    default: 'display_order',
  })
  @IsOptional()
  @IsIn(['display_order', 'difficulty', 'xp_reward', 'created_at'])
  sort_by?: string = 'display_order';

  @ApiPropertyOptional({ description: 'Sort direction', enum: ['ASC', 'DESC'], default: 'ASC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  @Transform(({ value }) => value?.toUpperCase())
  sort_dir?: 'ASC' | 'DESC' = 'ASC';
}

// ─── Submit ──────────────────────────────────────────────────────────────────

export class SubmitExerciseDto {
  @ApiProperty({ description: 'Target exercise ID' })
  @IsInt()
  @Min(1)
  exercise_id: number;

  @ApiProperty({ description: 'Source code submitted by user' })
  @IsString()
  submitted_code: string;

  @ApiProperty({
    description: 'Programming language',
    enum: ['java', 'python', 'cpp', 'javascript'],
    default: 'java',
  })
  @IsIn(['java', 'python', 'cpp', 'javascript'])
  language: string;
}

// ─── Run (no grade, just stdout) ─────────────────────────────────────────────

export class RunCodeDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  exercise_id: number;

  @ApiProperty()
  @IsString()
  code: string;

  @ApiProperty({ enum: ['java', 'python', 'cpp', 'javascript'], default: 'java' })
  @IsIn(['java', 'python', 'cpp', 'javascript'])
  language: string;

  @ApiPropertyOptional({ description: 'Custom stdin' })
  @IsOptional()
  @IsString()
  input?: string;
}
