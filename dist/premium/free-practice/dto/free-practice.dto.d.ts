export declare class FilterExercisesDto {
    difficulty?: 'easy' | 'medium' | 'hard';
    course_id?: number;
    topic_tag?: string;
    status?: 'not_started' | 'in_progress' | 'completed';
    exercise_type?: string;
    keyword?: string;
    page?: number;
    limit?: number;
    sort_by?: string;
    sort_dir?: 'ASC' | 'DESC';
}
export declare class SubmitExerciseDto {
    exercise_id: number;
    submitted_code: string;
    language: string;
}
export declare class RunCodeDto {
    exercise_id: number;
    code: string;
    language: string;
    input?: string;
}
