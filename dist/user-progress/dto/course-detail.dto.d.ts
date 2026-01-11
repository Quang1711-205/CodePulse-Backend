export declare class LessonProgressDto {
    lesson_id: number;
    lesson_title: string;
    estimated_minutes: number;
    display_order: number;
    language: string;
    total_exercises: number;
    is_completed: boolean;
    completion_percentage: number;
    completed_exercises: number;
}
export declare class SectionProgressDto {
    section_id: number;
    section_name: string;
    description: string;
    display_order: number;
    total_lessons: number;
    completed_lessons: number;
    completion_percentage: number;
    is_completed: boolean;
    lessons: LessonProgressDto[];
}
export declare class CourseDetailProgressDto {
    path_id: number;
    path_name: string;
    description: string;
    difficulty_level: string;
    estimated_hours: number;
    total_sections: number;
    completed_sections: number;
    overall_completion_percentage: number;
    is_enrolled: boolean;
    started_at?: Date;
    completed_at?: Date;
    sections: SectionProgressDto[];
}
