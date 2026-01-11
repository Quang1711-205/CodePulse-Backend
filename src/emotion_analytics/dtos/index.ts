import { IsString, IsOptional, IsNumber, IsEnum, IsObject, IsArray, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Start Session DTO
export class StartSessionDto {
  @ApiProperty({ description: 'User ID', example: 'user-123' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Exercise ID', example: 'exercise-456' })
  @IsString()
  exerciseId: string;

  @ApiPropertyOptional({ description: 'Device type', example: 'desktop' })
  @IsOptional()
  @IsString()
  deviceType?: string;

  @ApiPropertyOptional({ description: 'Browser name', example: 'Chrome' })
  @IsOptional()
  @IsString()
  browser?: string;
}

// Keystroke DTO
export class KeystrokeDto {
  @ApiProperty({ description: 'Unix timestamp', example: 1609459200.123 })
  @IsNumber()
  timestamp: number;

  @ApiProperty({ description: 'Event type', enum: ['keydown', 'keyup'] })
  @IsEnum(['keydown', 'keyup'])
  event_type: 'keydown' | 'keyup';

  @ApiProperty({ description: 'Key code', example: 'KeyA' })
  @IsString()
  key_code: string;

  @ApiPropertyOptional({ description: 'Key type', enum: ['letter', 'digit', 'control', 'arrow', 'other'] })
  @IsOptional()
  @IsEnum(['letter', 'digit', 'control', 'arrow', 'other'])
  key_type?: string;

  @ApiPropertyOptional({ description: 'Dwell time (ms)', example: 120 })
  @IsOptional()
  @IsNumber()
  dwell_time?: number;

  @ApiPropertyOptional({ description: 'Flight time (ms)', example: 250 })
  @IsOptional()
  @IsNumber()
  flight_time?: number;
}

// Process Keystroke DTO
export class ProcessKeystrokeDto {
  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId: string;

  @ApiProperty({ description: 'Keystroke data', type: KeystrokeDto })
  @IsObject()
  keystroke: KeystrokeDto;
}

// AI Result DTO (from AI service)
export class AiResultDto {
  @ApiProperty({ enum: ['negative', 'neutral', 'positive'] })
  emotion: 'negative' | 'neutral' | 'positive';

  @ApiProperty()
  emotion_vi: string;

  @ApiProperty()
  emoji: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ minimum: 0, maximum: 1 })
  confidence: number;

  @ApiProperty({ minimum: 0, maximum: 1 })
  stability: number;

  @ApiProperty({ enum: ['low', 'medium', 'high'] })
  strength: 'low' | 'medium' | 'high';

  @ApiProperty()
  is_reliable: boolean;

  @ApiProperty({
    type: 'object',
    properties: {
      negative: { type: 'number' },
      neutral: { type: 'number' },
      positive: { type: 'number' },
    },
  })
  probabilities: {
    negative: number;
    neutral: number;
    positive: number;
  };

  @ApiProperty()
  suggestion: string;

  @ApiProperty()
  timestamp: number;
}

// Ingest Snapshot DTO
export class IngestSnapshotDto {
  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId: string;

  @ApiProperty({ description: 'AI prediction result', type: AiResultDto })
  @IsObject()
  aiResult: AiResultDto;

  @ApiPropertyOptional({ description: 'Buffer size', example: 15 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  bufferSize?: number;
}

// Query DTOs
export class GetSessionsQueryDto {
  @ApiPropertyOptional({ description: 'Limit', example: 20, default: 20 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ description: 'Offset', example: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;

  @ApiPropertyOptional({ description: 'Status filter', enum: ['active', 'completed', 'abandoned', 'error'] })
  @IsOptional()
  @IsEnum(['active', 'completed', 'abandoned', 'error'])
  status?: string;
}

export class GetDashboardQueryDto {
  @ApiPropertyOptional({ description: 'Time range', enum: ['week', 'month', 'all'], default: 'week' })
  @IsOptional()
  @IsEnum(['week', 'month', 'all'])
  timeRange?: 'week' | 'month' | 'all';
}