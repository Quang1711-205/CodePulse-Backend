// src/mental-health/dto/parent-dashboard.dto.ts

import { ApiProperty } from '@nestjs/swagger';

export class ParentOverviewResponseDto {
  @ApiProperty({ 
    enum: ['STABLE', 'NEEDS_ATTENTION', 'NEEDS_REST'],
    example: 'STABLE',
    description: 'Trạng thái tổng quát'
  })
  status: 'STABLE' | 'NEEDS_ATTENTION' | 'NEEDS_REST';

  @ApiProperty({ 
    enum: ['😊', '😐', '⚠️'],
    example: '😊',
  })
  statusIcon: '😊' | '😐' | '⚠️';

  @ApiProperty({ 
    example: 'Tình trạng học tập tuần này ổn định. Con đang tập trung tốt.',
    description: 'Mô tả dễ hiểu cho phụ huynh'
  })
  summary: string;

  @ApiProperty()
  lastUpdated: Date;
}

export class DailyStatusDto {
  @ApiProperty()
  date: Date;

  @ApiProperty({ enum: ['good', 'okay', 'needs_attention'] })
  status: 'good' | 'okay' | 'needs_attention';

  @ApiProperty({ enum: ['😊', '😐', '😟'] })
  icon: '😊' | '😐' | '😟';

  @ApiProperty({ required: false })
  note?: string;
}

export class ParentTrendsResponseDto {
  @ApiProperty({ enum: ['week', 'month'] })
  period: 'week' | 'month';

  @ApiProperty()
  periodStart: Date;

  @ApiProperty()
  periodEnd: Date;

  @ApiProperty({ type: [DailyStatusDto] })
  dailyData: DailyStatusDto[];

  @ApiProperty({
    example: {
      stress: 'LOW',
      focus: 'STABLE',
      resilience: 'GOOD'
    }
  })
  indicators: {
    stress: 'LOW' | 'MEDIUM' | 'HIGH';
    focus: 'INCREASING' | 'STABLE' | 'DECREASING';
    resilience: 'GOOD' | 'OKAY' | 'NEEDS_SUPPORT';
  };
}

export class ParentAlertResponseDto {
  @ApiProperty({ enum: ['YELLOW', 'ORANGE', 'RED'] })
  level: 'YELLOW' | 'ORANGE' | 'RED';

  @ApiProperty({ enum: ['⚡', '⚠️', '🚨'] })
  icon: '⚡' | '⚠️' | '🚨';

  @ApiProperty({ 
    example: 'Con có dấu hiệu căng thẳng nhẹ trong học tập gần đây' 
  })
  message: string;

  @ApiProperty({ 
    example: 'Kéo dài 5 buổi học gần đây' 
  })
  pattern: string;

  @ApiProperty({ 
    example: 'Hỏi con xem phần nào đang khó' 
  })
  suggestion: string;

  @ApiProperty()
  detectedAt: Date;
}

export class ParentSuggestionActionDto {
  @ApiProperty({ example: 'Hôm nay con học có vui không?' })
  text: string;

  @ApiProperty({ required: false })
  example?: string;
}

export class ParentSuggestionResponseDto {
  @ApiProperty({ enum: ['TALK', 'REST', 'PRAISE', 'SUPPORT'] })
  category: 'TALK' | 'REST' | 'PRAISE' | 'SUPPORT';

  @ApiProperty({ enum: ['💬', '⏸️', '🎉', '🤝'] })
  icon: '💬' | '⏸️' | '🎉' | '🤝';

  @ApiProperty({ example: 'Trò chuyện với con' })
  title: string;

  @ApiProperty({ type: [ParentSuggestionActionDto] })
  actions: ParentSuggestionActionDto[];
}