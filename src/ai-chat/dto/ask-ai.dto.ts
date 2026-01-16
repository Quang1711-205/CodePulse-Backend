import { IsNotEmpty, IsString, MaxLength, IsOptional, IsIn } from "class-validator";

export class AskAIDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  question: string;

  @IsOptional()
  @IsString()
  session_id?: string;

  @IsOptional()
  @IsIn(['concise', 'deep'])
  mode?: 'concise' | 'deep' = 'concise';
}