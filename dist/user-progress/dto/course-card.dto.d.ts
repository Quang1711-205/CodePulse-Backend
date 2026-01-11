export declare class CourseCardDto {
    path_id: number;
    path_name: string;
    description: string;
    difficulty_level: 'beginner' | 'intermediate' | 'advanced';
    estimated_hours: number;
    thumbnail_url?: string;
    total_sections: number;
    total_lessons: number;
    total_students: number;
    average_rating: number;
    progress_percentage: number;
    is_enrolled: boolean;
    completed_lessons: number;
    total_lessons_in_path: number;
}
