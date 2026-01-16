import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from 'src/entities/user.entity';
import { LearningPath } from 'src/entities/learning-path.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(LearningPath)
    private learningPathRepository: Repository<LearningPath>,
    @InjectRepository(Exercise)
    private exerciseRepository: Repository<Exercise>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepository: Repository<ExerciseSubmission>,
  ) {}

  async getAdminDashboard() {
    const [
      totalUsers,
      activeUsers,
      totalCourses,
      totalExercises,
      totalSubmissions,
      todaySubmissions,
    ] = await Promise.all([
      this.userRepository.count({ where: { is_active: true } }),
      this.userRepository.count({
        where: {
          is_active: true,
          last_login: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      }),
      this.learningPathRepository.count({ where: { is_active: true } }),
      this.exerciseRepository.count({ where: { is_active: true } }),
      this.submissionRepository.count(),
      this.submissionRepository.count({
        where: {
          submitted_at: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      }),
    ]);

    return {
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          totalCourses,
          totalExercises,
          totalSubmissions,
          todaySubmissions,
        },
        timestamp: new Date(),
      },
    };
  }
}