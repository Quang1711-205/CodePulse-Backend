export declare class PremiumUserXpLog {
    xp_id: number;
    user_id: number;
    xp_amount: number;
    source: 'lesson' | 'exercise' | 'assessment' | 'streak_bonus' | 'challenge' | 'daily_goal';
    ref_id: number | null;
    earned_at: Date;
}
