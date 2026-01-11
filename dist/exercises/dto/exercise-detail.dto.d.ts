export declare class ExerciseDetailDto {
    exercise_id: number;
    exercise_title: string;
    problem_description: string;
    input_format: string;
    output_format: string;
    constraints: string;
    sample_input: string;
    sample_output: string;
    explanation: string;
    difficulty: string;
    initial_code: string;
    xp_reward: number;
    hint_cost: number;
    max_score: number;
    time_limit_seconds: number;
    memory_limit_mb: number;
    lesson: {
        lesson_id: number;
        lesson_title: string;
        section_id: number;
    };
    steps: Array<{
        step_id: number;
        step_number: number;
        step_description: string;
        hint_text: string;
    }>;
    test_cases_count: number;
    user_progress: {
        is_completed: boolean;
        best_score: number;
        total_attempts: number;
    };
}
