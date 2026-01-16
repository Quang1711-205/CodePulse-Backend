import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';

import { User } from 'src/entities/user.entity';
import { UserPathProgress } from 'src/entities/user-path-progress.entity';
import { ExerciseSubmission } from 'src/entities/exercise-submissions.entity';
import { XpTransaction } from 'src/entities/xp-transactions.entity';


@Injectable()
export class AdminUsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepository: Repository<UserPathProgress>,
    @InjectRepository(ExerciseSubmission)
    private submissionRepository: Repository<ExerciseSubmission>,
    @InjectRepository(XpTransaction)
    private xpTransactionRepository: Repository<XpTransaction>,
  ) {}

  async getAllUsers(
    page: number,
    limit: number,
    search?: string,
    role?: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.username = Like(`%${search}%`);
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.isActive = status === 'active';
    }

    const [users, total] = await this.userRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { created_at: 'DESC' },
      select: [
        'user_id',
        'username',
        'email',
        'full_name',
        'role',
        'is_active',
        'total_xp',
        'level',
        'current_streak',
        'created_at',
        'last_login',
      ],
    });

    return {
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserDetail(userId: number) {
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
      select: [
        'user_id',
        'username',
        'email',
        'full_name',
        'avatar_url',
        'role',
        'is_active',
        'total_xp',
        'hint_points',
        'level',
        'current_streak',
        'created_at',
        'last_login',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [enrolledCourses, completedExercises, totalSubmissions, totalXpEarned] =
      await Promise.all([
        this.pathProgressRepository.count({
          where: { user_id: userId },
        }),
        this.submissionRepository.count({
          where: { user_id: userId, status: 'accepted' },
        }),
        this.submissionRepository.count({
          where: { user_id: userId },
        }),
        this.xpTransactionRepository
          .createQueryBuilder('xp')
          .select('SUM(xp.xp_amount)', 'total')
          .where('xp.user_id = :userId', { userId })
          .getRawOne(),
      ]);

    return {
      success: true,
      data: {
        ...user,
        statistics: {
          enrolledCourses,
          completedExercises,
          totalSubmissions,
          totalXpEarned: parseInt(totalXpEarned?.total || 0),
          acceptanceRate:
            totalSubmissions > 0
              ? ((completedExercises / totalSubmissions) * 100).toFixed(2)
              : 0,
        },
      },
    };
  }

  async getUserActivity(userId: number, days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const submissions = await this.submissionRepository
      .createQueryBuilder('submission')
      .select('DATE(submission.submitted_at)', 'date')
      .addSelect('COUNT(*)', 'count')
      .addSelect(
        'SUM(CASE WHEN submission.status = "accepted" THEN 1 ELSE 0 END)',
        'accepted',
      )
      .where('submission.user_id = :userId', { userId })
      .andWhere('submission.submitted_at >= :startDate', { startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    const xpTransactions = await this.xpTransactionRepository
      .createQueryBuilder('xp')
      .select('DATE(xp.earned_at)', 'date')
      .addSelect('SUM(xp.xp_amount)', 'totalXp')
      .where('xp.user_id = :userId', { userId })
      .andWhere('xp.earned_at >= :startDate', { startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    return {
      success: true,
      data: {
        period: `Last ${days} days`,
        submissions: submissions.map((s) => ({
          date: s.date,
          total: parseInt(s.count),
          accepted: parseInt(s.accepted),
        })),
        xpEarned: xpTransactions.map((xp) => ({
          date: xp.date,
          xp: parseInt(xp.totalXp),
        })),
      },
    };
  }

  async getUserProgress(userId: number) {
    const pathProgress = await this.pathProgressRepository.find({
      where: { user_id: userId },
      relations: ['learningPath'],
      select: {
        progress_id: true,
        completion_percentage: true,
        total_xp_earned: true,
        is_completed: true,
        started_at: true,
        completed_at: true,
        path: {
          path_id: true,
          path_name: true,
          difficulty_level: true,
        },
      },
    });

    return {
      success: true,
      data: pathProgress,
    };
  }

  async updateUser(userId: number, updateData: any) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const allowedFields = ['full_name', 'email', 'avatar_url'];
    const filteredData = Object.keys(updateData)
      .filter((key) => allowedFields.includes(key))
      .reduce((obj, key) => {
        obj[key] = updateData[key];
        return obj;
      }, {});

    await this.userRepository.update(userId, filteredData);

    return {
      success: true,
      message: 'User updated successfully',
    };
  }

  async updateUserRole(userId: number, role: string) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.update(userId, { role });

    return {
      success: true,
      message: 'User role updated successfully',
    };
  }

  async updateUserStatus(userId: number, isActive: boolean) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.update(userId, { is_active: isActive });

    return {
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    };
  }

  async deleteUser(userId: number) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Soft delete
    await this.userRepository.update(userId, { is_active: false });

    return {
      success: true,
      message: 'User deleted successfully',
    };
  }

  async resetUserPassword(userId: number) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8);

    // In real implementation, you should:
    // 1. Hash the password
    // 2. Send email to user
    // 3. Set password reset flag

    return {
      success: true,
      message: 'Password reset email sent',
      tempPassword, // Remove this in production
    };
  }
}