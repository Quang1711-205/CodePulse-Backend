import { Course } from '../../course_premium/entities/course.entity';
import { OnboardingOption } from './onboarding-option.entity';
export declare class OnboardingQuestion {
    question_id: number;
    course_id: number;
    question_text: string;
    hint_text: string | null;
    answer_type: 'single' | 'multi';
    display_order: number;
    is_active: number;
    section_id: number | null;
    question_group: 'preference' | 'knowledge';
    course: Course;
    options: OnboardingOption[];
}
