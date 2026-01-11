import { IsInt, IsBoolean, IsOptional, IsEnum } from 'class-validator';

export class UpdateLessonProgressDto {
  @IsInt()
  lesson_id: number;

  @IsOptional()
  @IsBoolean()
  theory_viewed?: boolean;

  @IsOptional()
  @IsBoolean()
  quiz_completed?: boolean;
}

export class StartLessonDto {
  @IsInt()
  lesson_id: number;
}