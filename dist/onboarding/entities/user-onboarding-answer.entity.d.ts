export interface OnboardingAnswersJson {
    goal?: string;
    time?: string;
    style?: string;
    knowledge?: Record<string, {
        value_key: string;
        roadmap_action: string;
    }>;
}
export declare class UserOnboardingAnswer {
    answer_id: number;
    user_id: number;
    course_id: number;
    answers_json: OnboardingAnswersJson;
    completed_at: Date;
    version: number;
}
