import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  Max,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertStatus } from '../entities/Mentals-healths-alert.entity';

// ==========================================
// QUERY DTOs
// ==========================================

export class GetAlertsQueryDto {
  @ApiPropertyOptional({
    enum: ['active', 'acknowledged', 'resolved', 'dismissed'],
    description: 'Filter by status',
  })
  @IsOptional()
  @IsEnum(['active', 'acknowledged', 'resolved', 'dismissed'])
  status?: AlertStatus;

  @ApiPropertyOptional({
    description: 'Number of results',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class GetInterventionsQueryDto {
  @ApiPropertyOptional({
    description: 'Number of results',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

// ==========================================
// REQUEST DTOs
// ==========================================

export class SubmitInterventionFeedbackDto {
  @ApiProperty({
    description: 'Effectiveness rating',
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({
    description: 'User feedback text',
    example: 'The breathing exercise really helped!',
  })
  @IsOptional()
  @IsString()
  feedback?: string;
}

// ==========================================
// RESPONSE DTOs (for documentation)
// ==========================================

export class RiskComponentDto {
  @ApiProperty({ description: 'Stress risk score (0-100)' })
  stress: number;

  @ApiProperty({ description: 'Burnout risk score (0-100)' })
  burnout: number;

  @ApiProperty({ description: 'Engagement risk score (0-100)' })
  engagement: number;

  @ApiProperty({ description: 'Emotional stability risk score (0-100)' })
  stability: number;
}

export class TrendDto {
  @ApiProperty({ description: 'Mental health trend (7 days)' })
  mentalHealth7d: number;

  @ApiProperty({ description: 'Mental health trend (30 days)' })
  mentalHealth30d: number;

  @ApiProperty({ description: 'Focus trend (7 days)' })
  focus7d: number;

  @ApiProperty({ description: 'Stress trend (7 days)' })
  stress7d: number;
}

export class PatternFlagsDto {
  @ApiProperty()
  consistentStruggle: boolean;

  @ApiProperty()
  decliningPattern: boolean;

  @ApiProperty()
  irregularSchedule: boolean;

  @ApiProperty()
  excessiveStudy: boolean;
}

export class ActivityMetricsDto {
  @ApiProperty()
  sessionsLast7d: number;

  @ApiProperty()
  sessionsLast30d: number;

  @ApiProperty()
  avgSessionMinutes: number;

  @ApiProperty()
  abandonedRate: number;
}

export class RiskProfileResponseDto {
  @ApiProperty({ enum: ['low', 'moderate', 'high', 'severe'] })
  overallRiskLevel: string;

  @ApiProperty({ description: 'Composite risk score (0-100)' })
  riskScore: number;

  @ApiProperty({ type: RiskComponentDto })
  components: RiskComponentDto;

  @ApiProperty({ type: TrendDto })
  trends: TrendDto;

  @ApiProperty({ type: PatternFlagsDto })
  flags: PatternFlagsDto;

  @ApiProperty({ type: ActivityMetricsDto })
  activity: ActivityMetricsDto;

  @ApiProperty({ type: [String] })
  recommendations: string[];

  @ApiProperty()
  interventionNeeded: boolean;

  @ApiProperty()
  lastCalculated: Date;
}

export class AlertRecommendationDto {
  @ApiProperty({ enum: ['high', 'medium', 'low'] })
  priority: string;

  @ApiProperty()
  action: string;

  @ApiProperty()
  description: string;

  @ApiPropertyOptional({ type: [Object] })
  resources?: Array<{
    type: string;
    url: string;
    title: string;
  }>;
}

export class AlertItemDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  sessionId?: string;

  @ApiProperty()
  type: string;

  @ApiProperty({ enum: ['info', 'warning', 'critical', 'emergency'] })
  severity: string;

  @ApiProperty({ enum: ['active', 'acknowledged', 'resolved', 'dismissed'] })
  status: string;

  @ApiProperty()
  message: string;

  @ApiProperty({ type: [AlertRecommendationDto] })
  recommendations: AlertRecommendationDto[];

  @ApiProperty()
  riskScore: number;

  @ApiProperty()
  detectedAt: Date;

  @ApiPropertyOptional()
  acknowledgedAt?: Date;

  @ApiPropertyOptional()
  resolvedAt?: Date;
}

export class InterventionContentDto {
  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional({ type: [String] })
  actions?: string[];

  @ApiPropertyOptional({ type: [Object] })
  resources?: Array<{
    type: string;
    url: string;
    title: string;
  }>;
}

export class InterventionItemDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  alertId?: string;

  @ApiProperty()
  type: string;

  @ApiProperty({ enum: ['sent', 'viewed', 'engaged', 'completed', 'ignored'] })
  status: string;

  @ApiProperty()
  message: string;

  @ApiProperty({ type: InterventionContentDto })
  content: InterventionContentDto;

  @ApiProperty()
  deliveryChannel: string;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  viewedAt?: Date;

  @ApiPropertyOptional()
  engagedAt?: Date;

  @ApiPropertyOptional()
  completedAt?: Date;

  @ApiPropertyOptional({ minimum: 1, maximum: 5 })
  effectivenessRating?: number;
}

export class MentalHealthDashboardResponseDto {
  @ApiProperty({ type: RiskProfileResponseDto, nullable: true })
  riskProfile: RiskProfileResponseDto | null;

  @ApiProperty({
    type: Object,
    properties: {
      count: { type: 'number' },
      critical: { type: 'number' },
      warning: { type: 'number' },
      alerts: { type: 'array', items: { $ref: '#/components/schemas/AlertItemDto' } },
    },
  })
  activeAlerts: {
    count: number;
    critical: number;
    warning: number;
    alerts: AlertItemDto[];
  };

  @ApiProperty({ type: [InterventionItemDto] })
  recentInterventions: InterventionItemDto[];
}

export class InterventionEffectivenessResponseDto {
  @ApiProperty()
  totalSent: number;

  @ApiProperty({ description: 'Percentage of interventions viewed' })
  viewedRate: number;

  @ApiProperty({ description: 'Percentage of interventions engaged with' })
  engagedRate: number;

  @ApiProperty({ description: 'Percentage of interventions completed' })
  completedRate: number;

  @ApiProperty({ description: 'Average rating (1-5)' })
  avgRating: number;
}

// ==========================================
// ADMIN DTOs
// ==========================================

export class HighRiskUserDto {
  @ApiProperty()
  userId: string;

  @ApiProperty({ enum: ['high', 'severe'] })
  riskLevel: string;

  @ApiProperty()
  riskScore: number;

  @ApiProperty()
  unresolvedAlertsCount: number;

  @ApiProperty()
  interventionNeeded: boolean;

  @ApiPropertyOptional()
  lastAlertAt?: Date;
}

export class SystemHealthMetricsDto {
  @ApiProperty()
  totalUsers: number;

  @ApiProperty()
  highRiskUsers: number;

  @ApiProperty()
  activeAlertsCount: number;

  @ApiProperty()
  interventionsSent24h: number;

  @ApiProperty()
  avgInterventionEngagement: number;
}