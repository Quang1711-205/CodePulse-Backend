import { User } from './user.entity';
import { ExerciseComment } from './exercise-comments.entity';
export declare class CommentLike {
    like_id: number;
    user_id: number;
    comment_id: number;
    created_at: Date;
    user: User;
    comment: ExerciseComment;
}
