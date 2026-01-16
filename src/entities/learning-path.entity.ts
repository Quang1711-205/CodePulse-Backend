// src/entities/learning-paths.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { PathSection } from './path-sections.entity';
import { UserPathProgress } from './user-path-progress.entity';
import { CourseRating } from './course-ratings.entity';
import { User } from './user.entity';

@Entity('learning_paths')
export class LearningPath {
  @PrimaryGeneratedColumn()
  path_id: number;

  @Column({ length: 100 })
  path_name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ['beginner', 'intermediate', 'advanced'] })
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';

  @Column({ type: 'int', nullable: true })
  estimated_hours: number;

  @Column({ type: 'int', nullable: true })
  display_order: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'varchar', length: 1000, nullable: true, comment: 'URL hình ảnh khóa học' })
  image_url: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => PathSection, section => section.path)
  sections: PathSection[];

  @OneToMany(() => UserPathProgress, progress => progress.path)
  user_progresses: UserPathProgress[];

  @OneToMany(() => CourseRating, rating => rating.path)
  ratings: CourseRating[];

  @OneToMany(() => User, user => user.learningPath)
  users: User[];

  
}