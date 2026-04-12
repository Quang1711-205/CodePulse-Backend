export declare class PremiumExercise {
    exercise_id: number;
    lesson_id: number | null;
    section_id: number | null;
    course_id: number;
    title: string;
    slug: string;
    description: string;
    input_format: string | null;
    output_format: string | null;
    constraints: string | null;
    sample_input: string | null;
    sample_output: string | null;
    explanation: string | null;
    difficulty: 'easy' | 'medium' | 'hard';
    exercise_type: 'lesson_exercise' | 'free_practice' | 'challenge' | 'assessment';
    language_code: string;
    initial_code: string | null;
    time_limit_sec: number;
    memory_limit_mb: number;
    xp_reward: number;
    hint_cost: number;
    max_score: number;
    topic_tag: string | null;
    display_order: number;
    is_active: number;
    created_at: Date;
    updated_at: Date;
}
