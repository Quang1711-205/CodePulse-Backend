import { Repository } from 'typeorm';
import { EarlyWarningService } from './early-warning.service';
import { MentalHealthDashboardService } from './mental-health-dashboard.service';
import { RiskProfileService } from './Risk-profile.service';
import { MentalHealthRiskProfile } from '../entities/Mental-health-risk-profile.entity';
import { EmotionSession } from '../entities/emotion-session.entity';
export interface ParentOverviewDto {
    status: 'STABLE' | 'NEEDS_ATTENTION' | 'NEEDS_REST';
    statusIcon: '😊' | '😐' | '⚠️';
    summary: string;
    lastUpdated: Date;
}
export interface ParentTrendsDto {
    period: 'week' | 'month';
    periodStart: Date;
    periodEnd: Date;
    dailyData: Array<{
        date: Date;
        status: 'good' | 'okay' | 'needs_attention';
        icon: '😊' | '😐' | '😟';
        note?: string;
    }>;
    indicators: {
        stress: 'LOW' | 'MEDIUM' | 'HIGH';
        focus: 'INCREASING' | 'STABLE' | 'DECREASING';
        resilience: 'GOOD' | 'OKAY' | 'NEEDS_SUPPORT';
    };
}
export interface ParentAlertDto {
    level: 'YELLOW' | 'ORANGE' | 'RED';
    icon: '⚡' | '⚠️' | '🚨';
    message: string;
    pattern: string;
    suggestion: string;
    detectedAt: Date;
}
export interface ParentSuggestionDto {
    category: 'TALK' | 'REST' | 'PRAISE' | 'SUPPORT';
    icon: '💬' | '⏸️' | '🎉' | '🤝';
    title: string;
    actions: Array<{
        text: string;
        example?: string;
    }>;
}
export declare class ParentDashboardService {
    private readonly profileRepo;
    private readonly sessionRepo;
    private readonly earlyWarningService;
    private readonly dashboardService;
    private readonly riskProfileService;
    private readonly logger;
    constructor(profileRepo: Repository<MentalHealthRiskProfile>, sessionRepo: Repository<EmotionSession>, earlyWarningService: EarlyWarningService, dashboardService: MentalHealthDashboardService, riskProfileService: RiskProfileService);
    getParentOverview(userId: string): Promise<ParentOverviewDto>;
    getParentTrends(userId: string, period: 'week' | 'month'): Promise<ParentTrendsDto>;
    getParentAlerts(userId: string): Promise<ParentAlertDto[]>;
    getParentSuggestions(userId: string): Promise<ParentSuggestionDto[]>;
    getWeeklyReport(userId: string): Promise<{
        period: {
            start: Date;
            end: Date;
        };
        summary: {
            overall: string;
            weekSummary: string;
            totalDays: number;
            goodDays: number;
            okayDays: number;
            difficultDays: number;
        };
        highlights: string[];
        activeAlerts: ParentAlertDto[];
        suggestions: ParentSuggestionDto[];
        generatedAt: Date;
    }>;
}
