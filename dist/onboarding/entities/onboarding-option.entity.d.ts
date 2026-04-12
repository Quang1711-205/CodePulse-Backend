import { OnboardingQuestion } from './onboarding-question.entity';
export declare class OnboardingOption {
    option_id: number;
    question_id: number;
    option_text: string;
    emoji: string | null;
    topic_tags: string | null;
    value_key: string | null;
    display_order: number;
    roadmap_action: 'skip' | 'focus' | 'normal' | null;
    question: OnboardingQuestion;
}
