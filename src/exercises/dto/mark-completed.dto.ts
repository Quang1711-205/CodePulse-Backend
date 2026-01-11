import { IsInt, IsNotEmpty, IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class MarkExerciseCompletedDto {
  @IsInt()
  @IsNotEmpty()
  exercise_id: number;

  @IsString()
  @IsNotEmpty()
  submitted_code: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  pass_percentage: number;

  @IsInt()
  test_cases_passed: number;

  @IsInt()
  total_test_cases: number;

  @IsOptional()
  @IsNumber()
  execution_time_ms?: number;

  @IsOptional()
  @IsNumber()
  memory_used_mb?: number;

  @IsOptional()
  @IsString()
  language?: string = 'python';
}
