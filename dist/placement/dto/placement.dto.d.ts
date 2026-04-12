export declare class QuestionAnswerDto {
    exercise_id: number;
    submitted_code: string;
    time_spent_sec?: number;
}
export declare class SubmitPlacementDto {
    user_id: number;
    assessment_id: number;
    answers: QuestionAnswerDto[];
    total_time_sec?: number;
}
export declare class SkipPlacementDto {
    user_id: number;
}
export declare class GetResultQueryDto {
    user_id: number;
    result_id?: number;
}
