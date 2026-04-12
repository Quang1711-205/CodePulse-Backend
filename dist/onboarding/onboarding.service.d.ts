import { Repository, DataSource } from 'typeorm';
import { OnboardingQuestion } from './entities/onboarding-question.entity';
import { UserOnboardingAnswer } from './entities/user-onboarding-answer.entity';
import { UserRoadmap } from './entities/user-roadmap.entity';
import { Course } from '../course_premium/entities/course.entity';
import { CourseSection } from 'src/course_premium/entities/course-section.entity';
import { SubmitOnboardingDto } from './dto/onboarding.dto';
export declare class OnboardingService {
    private readonly questionRepo;
    private readonly answerRepo;
    private readonly roadmapRepo;
    private readonly courseRepo;
    private readonly sectionRepo;
    private readonly premiumDS;
    private readonly logger;
    constructor(questionRepo: Repository<OnboardingQuestion>, answerRepo: Repository<UserOnboardingAnswer>, roadmapRepo: Repository<UserRoadmap>, courseRepo: Repository<Course>, sectionRepo: Repository<CourseSection>, premiumDS: DataSource);
    getQuestions(courseId: number): Promise<{
        question_id: number;
        question_text: string;
        hint_text: string;
        answer_type: "single" | "multi";
        section_id: number;
        question_group: "preference" | "knowledge";
        display_order: number;
        options: {
            option_id: number;
            option_text: string;
            emoji: string;
            value_key: string;
            roadmap_action: "skip" | "focus" | "normal";
        }[];
    }[]>;
    getOnboardingStatus(userId: number, courseId: number): Promise<{
        has_completed_quiz: boolean;
        version: number;
        completed_at: Date;
        has_roadmap: boolean;
        answers: import("./entities/user-onboarding-answer.entity").OnboardingAnswersJson;
    }>;
    submitQuiz(courseId: number, dto: SubmitOnboardingDto): Promise<{
        course_id: number;
        user_id: number;
        summary: {
            total_sections: number;
            focus_count: number;
            normal_count: number;
            skip_count: number;
            total_focus_hours: number;
        };
        sections: {
            roadmap_id: number;
            section_id: number;
            section_name: string;
            topic_tag: string;
            display_order: number;
            initial_status: import("./entities/user-roadmap.entity").RoadmapInitialStatus;
            current_status: import("./entities/user-roadmap.entity").RoadmapCurrentStatus;
            estimated_hours: number;
            mastery_score: number;
            priority_order: number;
            is_locked: boolean;
            badge: {
                color: string;
                label: string;
            };
        }[];
    }>;
    getRoadmap(userId: number, courseId: number): Promise<{
        course_id: number;
        user_id: number;
        summary: {
            total_sections: number;
            focus_count: number;
            normal_count: number;
            skip_count: number;
            total_focus_hours: number;
        };
        sections: {
            roadmap_id: number;
            section_id: number;
            section_name: string;
            topic_tag: string;
            display_order: number;
            initial_status: import("./entities/user-roadmap.entity").RoadmapInitialStatus;
            current_status: import("./entities/user-roadmap.entity").RoadmapCurrentStatus;
            estimated_hours: number;
            mastery_score: number;
            priority_order: number;
            is_locked: boolean;
            badge: {
                color: string;
                label: string;
            };
        }[];
    }>;
    confirmRoadmap(userId: number, courseId: number, skipPlacement: boolean): Promise<{
        confirmed: boolean;
        skip_placement: boolean;
        message: string;
        redirect_to: string;
    }>;
    private _getStatusBadge;
}
