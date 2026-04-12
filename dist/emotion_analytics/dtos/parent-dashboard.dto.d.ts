export declare class ParentOverviewResponseDto {
    status: 'STABLE' | 'NEEDS_ATTENTION' | 'NEEDS_REST';
    statusIcon: '😊' | '😐' | '⚠️';
    summary: string;
    lastUpdated: Date;
}
export declare class DailyStatusDto {
    date: Date;
    status: 'good' | 'okay' | 'needs_attention';
    icon: '😊' | '😐' | '😟';
    note?: string;
}
export declare class ParentTrendsResponseDto {
    period: 'week' | 'month';
    periodStart: Date;
    periodEnd: Date;
    dailyData: DailyStatusDto[];
    indicators: {
        stress: 'LOW' | 'MEDIUM' | 'HIGH';
        focus: 'INCREASING' | 'STABLE' | 'DECREASING';
        resilience: 'GOOD' | 'OKAY' | 'NEEDS_SUPPORT';
    };
}
export declare class ParentAlertResponseDto {
    level: 'YELLOW' | 'ORANGE' | 'RED';
    icon: '⚡' | '⚠️' | '🚨';
    message: string;
    pattern: string;
    suggestion: string;
    detectedAt: Date;
}
export declare class ParentSuggestionActionDto {
    text: string;
    example?: string;
}
export declare class ParentSuggestionResponseDto {
    category: 'TALK' | 'REST' | 'PRAISE' | 'SUPPORT';
    icon: '💬' | '⏸️' | '🎉' | '🤝';
    title: string;
    actions: ParentSuggestionActionDto[];
}
