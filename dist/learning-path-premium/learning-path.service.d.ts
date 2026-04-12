import { Repository, DataSource } from 'typeorm';
import { UserRoadmap } from '../onboarding/entities/user-roadmap.entity';
import { CourseSection } from '../course_premium/entities/course-section.entity';
import { Course } from '../course_premium/entities/course.entity';
import { RoadmapUpdateLog } from '../placement/entities/roadmap-update-log.entity';
import { AssessmentResult } from '../placement/entities/assessment-result.entity';
import { UpdateRoadmapDto, RoadmapUpdateTrigger } from './dto/learning-path.dto';
export declare class LearningPathService {
    private readonly roadmapRepo;
    private readonly sectionRepo;
    private readonly courseRepo;
    private readonly updateLogRepo;
    private readonly assessResultRepo;
    private readonly ds;
    private readonly logger;
    constructor(roadmapRepo: Repository<UserRoadmap>, sectionRepo: Repository<CourseSection>, courseRepo: Repository<Course>, updateLogRepo: Repository<RoadmapUpdateLog>, assessResultRepo: Repository<AssessmentResult>, ds: DataSource);
    getLearningPath(courseId: number, userId: number): Promise<{
        course_id: number;
        user_id: number;
        course_name: string;
        language_code: string;
        summary: {
            total_sections: number;
            completed_sections: number;
            completion_pct: number;
            status_breakdown: {
                strong: number;
                needs_review: number;
                normal: number;
                weak: number;
                focus: number;
                skip: number;
            };
            total_focus_hours: number;
            remaining_hours: number;
            avg_mastery: number;
        };
        next_recommended: {
            section_id: number;
            section_name: any;
            topic_tag: any;
            current_status: import("../onboarding/entities/user-roadmap.entity").RoadmapCurrentStatus;
            badge: {
                color: string;
                label: string;
            };
            mastery_score: number;
            estimated_hours: number;
            reason: string;
            action_url: string;
        };
        sections: {
            roadmap_id: number;
            section_id: number;
            section_name: any;
            topic_tag: any;
            display_order: any;
            initial_status: import("../onboarding/entities/user-roadmap.entity").RoadmapInitialStatus;
            current_status: import("../onboarding/entities/user-roadmap.entity").RoadmapCurrentStatus;
            badge: {
                color: string;
                label: string;
            };
            mastery_score: number;
            last_score: number;
            attempt_count: number;
            estimated_hours: number;
            progress: {
                completion_pct: any;
                exercises_done: any;
                total_exercises: any;
                best_score: any;
                is_completed: boolean;
                started: boolean;
            };
            priority_order: number;
            is_locked: boolean;
            last_updated: Date;
        }[];
        recommendations: any[];
        legend: {
            strong: {
                color: string;
                label: string;
                desc: string;
            };
            focus: {
                color: string;
                label: string;
                desc: string;
            };
            needs_review: {
                color: string;
                label: string;
                desc: string;
            };
            normal: {
                color: string;
                label: string;
                desc: string;
            };
            weak: {
                color: string;
                label: string;
                desc: string;
            };
            skip: {
                color: string;
                label: string;
                desc: string;
            };
        };
    }>;
    updateRoadmap(courseId: number, dto: UpdateRoadmapDto): Promise<{
        trigger: RoadmapUpdateTrigger;
        updated: boolean;
        changes: any[];
        message: string;
    }>;
    getNext(courseId: number, userId: number, currentSectionId?: number, currentLessonId?: number): Promise<{
        user_id: number;
        course_id: number;
        next_recommended: {
            section_id: number;
            section_name: any;
            topic_tag: any;
            current_status: import("../onboarding/entities/user-roadmap.entity").RoadmapCurrentStatus;
            badge: {
                color: string;
                label: string;
            };
            mastery_score: number;
            estimated_hours: number;
            reason: string;
            action_url: string;
        };
    }>;
    getUpdateHistory(courseId: number, userId: number): Promise<{
        user_id: number;
        course_id: number;
        history: {
            log_id: number;
            section_name: any;
            old_status: string;
            new_status: string;
            trigger_type: import("../placement/entities/roadmap-update-log.entity").TriggerType;
            score_at_change: number;
            reason_note: string;
            created_at: Date;
            badge_change: {
                from: {
                    color: string;
                    label: string;
                };
                to: {
                    color: string;
                    label: string;
                };
            };
        }[];
    }>;
    private _handleExerciseSubmit;
    private _handleSectionComplete;
    private _handleAssessmentUpdate;
    private _handleWeeklyRefresh;
    private _calcMasteryScore;
    private _getAvgScore;
    private _getAttemptCount;
    private _generateRecommendations;
    private _fetchProgressData;
    private _buildSectionView;
    private _buildSummary;
    private _pickNext;
    private _scoreToStatus;
    private _badge;
    private _nextReason;
}
