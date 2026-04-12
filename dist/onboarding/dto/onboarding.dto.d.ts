export declare class KnowledgeAnswerDto {
    value_key: string;
    roadmap_action: 'skip' | 'focus' | 'normal';
}
export declare class SubmitOnboardingDto {
    user_id: number;
    goal: string;
    time: string;
    style: string;
    knowledge?: Record<string, {
        value_key: string;
        roadmap_action: string;
    }>;
    level?: string;
    focus?: string[];
}
export declare class RoadmapSectionDto {
    section_id: number;
    section_name: string;
    topic_tag: string;
    display_order: number;
    initial_status: string;
    current_status: string;
    estimated_hours: number | null;
    is_focus: boolean;
}
