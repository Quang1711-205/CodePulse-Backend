import { IsString, IsNotEmpty, IsInt, IsEnum } from 'class-validator';

export class SubmitExerciseDto {
  @IsInt()
  @IsNotEmpty()
  exercise_id: number;

  @IsString()
  @IsNotEmpty()
  submitted_code: string;

  @IsEnum(['java', 'python', 'cpp', 'javascript'])
  language: string = 'python';
}