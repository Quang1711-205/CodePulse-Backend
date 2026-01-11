import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { Challenge } from './challenges.entity';
import { CommentLike } from './comment-likes.entity';
export declare class ExerciseComment {
    comment_id: number;
    user_id: number;
    exercise_id: number;
    challenge_id: number;
    comment_text: string;
    code_snippet: string;
    github_link: string;
    parent_comment_id: number;
    likes_count: number;
    is_flagged: boolean;
    created_at: Date;
    updated_at: Date;
    user: User;
    exercise: Exercise;
    challenge: Challenge;
    parent_comment: ExerciseComment;
    replies: ExerciseComment[];
    likes: CommentLike[];
}
