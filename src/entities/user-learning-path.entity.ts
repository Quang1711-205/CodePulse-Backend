import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { User } from './user.entity';
import { LearningPath } from './learning-path.entity';

@Entity('user_learning_paths')
export class UserLearningPath {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', unique: true })
  userId: number;

  @Column({ name: 'path_id' })
  pathId: number;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;

  @OneToOne(() => User, user => user.learningPath, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => LearningPath, path => path.users)
  @JoinColumn({ name: 'path_id' })
  path: LearningPath;
}