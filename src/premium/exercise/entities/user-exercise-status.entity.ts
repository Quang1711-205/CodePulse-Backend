import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

/**
 * Tracks per-user status for each free_practice exercise.
 * Stored in a separate table so the core `exercises` table stays clean.
 *
 * STATUS LIFECYCLE:
 *   not_started → in_progress → completed
 *
 * CREATE TABLE IF NOT EXISTS `user_exercise_status` (
 *   `status_id`      INT          NOT NULL AUTO_INCREMENT,
 *   `user_id`        INT          NOT NULL,
 *   `exercise_id`    INT          NOT NULL,
 *   `status`         ENUM('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
 *   `best_score`     TINYINT      DEFAULT NULL COMMENT '0-100 pass %',
 *   `attempt_count`  SMALLINT     NOT NULL DEFAULT 0,
 *   `last_submitted_at` TIMESTAMP NULL,
 *   `completed_at`   TIMESTAMP    NULL,
 *   `created_at`     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
 *   `updated_at`     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 *   PRIMARY KEY (`status_id`),
 *   UNIQUE KEY `uq_user_exercise` (`user_id`, `exercise_id`),
 *   KEY `idx_user_status` (`user_id`, `status`),
 *   KEY `idx_user_exercise` (`user_id`, `exercise_id`)
 * ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 */
@Entity('user_exercise_status')
@Index('uq_user_exercise', ['user_id', 'exercise_id'], { unique: true })
@Index('idx_user_status', ['user_id', 'status'])
export class UserExerciseStatus {
  @PrimaryGeneratedColumn()
  status_id: number;

  @Column()
  user_id: number;

  @Column()
  exercise_id: number;

  @Column({
    type: 'enum',
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started',
  })
  status: 'not_started' | 'in_progress' | 'completed';

  @Column({ type: 'tinyint', nullable: true })
  best_score: number | null;

  @Column({ default: 0 })
  attempt_count: number;

  @Column({ type: 'timestamp', nullable: true })
  last_submitted_at: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
