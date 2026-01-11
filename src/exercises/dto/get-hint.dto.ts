// src/modules/exercises/dto/get-hint.dto.ts
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class GetHintDto {
  @IsString()
  @IsNotEmpty()
  current_code: string; // Code đang viết dở trong editor

  @IsString()
  @IsNotEmpty()
  language: string; // python, java, cpp, javascript

  @IsOptional()
  @IsString()
  additional_context?: string; // Có thể thêm context nếu cần
}