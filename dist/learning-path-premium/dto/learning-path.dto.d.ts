export declare enum RoadmapUpdateTrigger {
    EXERCISE_SUBMIT = "exercise_submit",
    SECTION_COMPLETE = "section_complete",
    ASSESSMENT = "assessment",
    WEEKLY_REFRESH = "weekly_refresh"
}
export declare class GetLearningPathDto {
    user_id: number;
}
export declare class UpdateRoadmapDto {
    user_id: number;
    trigger: RoadmapUpdateTrigger;
    exercise_id?: number;
    exercise_score?: number;
    topic_tag?: string;
    section_id?: number;
    section_score?: number;
    assessment_result_id?: number;
}
export declare class GetNextDto {
    user_id: number;
    current_section_id?: number;
    current_lesson_id?: number;
}
