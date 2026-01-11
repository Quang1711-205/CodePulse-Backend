// src/modules/emotion-analytics/services/emotion-session.service.ts
import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not } from 'typeorm';
import { EmotionSession, SessionStatus } from '../entities/emotion-session.entity';
import { EmotionAiService } from './emotion-ai.service';

export interface StartSessionDto {
  userId: string;
  exerciseId: string;
  deviceType?: string;
  browser?: string;
}

@Injectable()
export class EmotionSessionService {
  private readonly logger = new Logger(EmotionSessionService.name);

  constructor(
    @InjectRepository(EmotionSession, 'emotionDB')
    private readonly sessionRepository: Repository<EmotionSession>,
    private readonly aiService: EmotionAiService,
  ) {}

  /**
   * BẮT ĐẦU phiên làm bài - Tạo session mới
   */
  async startSession(dto: StartSessionDto): Promise<EmotionSession> {
    this.logger.log(
      `Starting emotion session for user ${dto.userId}, exercise ${dto.exerciseId}`,
    );

    // Kiểm tra xem có session đang active không
    const activeSession = await this.sessionRepository.findOne({
      where: {
        userId: dto.userId,
        exerciseId: dto.exerciseId,
        status: SessionStatus.ACTIVE,
      },
    });

    if (activeSession) {
      this.logger.warn(
        `User ${dto.userId} already has active session for exercise ${dto.exerciseId}`,
      );
      // Có thể tự động close session cũ hoặc throw error
      // Tùy business logic, ở đây ta sẽ throw error
      throw new BadRequestException(
        'You already have an active session for this exercise. Please end it first.',
      );
    }

    // Reset AI buffer để đảm bảo clean state
    try {
      await this.aiService.resetBuffer();
    } catch (error) {
      this.logger.warn(`Failed to reset AI buffer: ${error.message}`);
      // Continue anyway
    }

    // Tạo session mới
    const session = this.sessionRepository.create({
      userId: dto.userId,
      exerciseId: dto.exerciseId,
      status: SessionStatus.ACTIVE,
      startedAt: new Date(),
      deviceType: dto.deviceType || null,
      browser: dto.browser || null,
      totalSnapshots: 0,
      lastSnapshotAt: null,
    });

    const savedSession = await this.sessionRepository.save(session);

    this.logger.log(`Session ${savedSession.id} started successfully`);

    return savedSession;
  }

  /**
   * Lấy thông tin session
   */
  async getSession(sessionId: string): Promise<EmotionSession> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
      relations: ['snapshots', 'summary'],
    });

    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    return session;
  }

  /**
   * Lấy active session của user cho exercise cụ thể
   */
  async getActiveSession(
    userId: string,
    exerciseId: string,
  ): Promise<EmotionSession | null> {
    return this.sessionRepository.findOne({
      where: {
        userId,
        exerciseId,
        status: SessionStatus.ACTIVE,
      },
    });
  }

  /**
   * Cập nhật metadata session (last snapshot time, total count)
   */
  async updateSessionMetadata(
    sessionId: string,
    updates: {
      lastSnapshotAt?: Date;
      totalSnapshots?: number;
    },
  ): Promise<void> {
    await this.sessionRepository.update(sessionId, updates);
  }

  /**
   * Đánh dấu session hoàn thành
   */
  async completeSession(sessionId: string): Promise<EmotionSession> {
    const session = await this.getSession(sessionId);

    if (session.status !== SessionStatus.ACTIVE) {
      throw new BadRequestException(
        `Session ${sessionId} is not active (status: ${session.status})`,
      );
    }

    const endedAt = new Date();
    
    // ✅ FIX: Tính duration an toàn
    let durationSeconds = Math.floor(
      (endedAt.getTime() - session.startedAt.getTime()) / 1000,
    );

    // ✅ Đảm bảo không âm
    if (durationSeconds < 0) {
      this.logger.warn(`⚠️ Negative duration: ${durationSeconds}s, setting to 0`);
      durationSeconds = 0;
    }

    // ✅ Session quá ngắn nhưng có snapshots → set = 1
    if (durationSeconds === 0 && session.totalSnapshots > 0) {
      durationSeconds = 1;
    }

    session.status = SessionStatus.COMPLETED;
    session.endedAt = endedAt;
    session.durationSeconds = durationSeconds;

    await this.sessionRepository.save(session);

    this.logger.log(
      `Session ${sessionId} completed. Duration: ${durationSeconds}s, Snapshots: ${session.totalSnapshots}`,
    );

    return session;
  }

  /**
   * Đánh dấu session bị abandoned (user rời đi không submit)
   */
  async abandonSession(sessionId: string): Promise<EmotionSession> {
    const session = await this.getSession(sessionId);

    const endedAt = new Date();
    
    // ✅ FIX: Dùng Math.max để đảm bảo >= 0
    const durationSeconds = Math.max(
      0,
      Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000)
    );

    session.status = SessionStatus.ABANDONED;
    session.endedAt = endedAt;
    session.durationSeconds = durationSeconds;

    await this.sessionRepository.save(session);

    this.logger.log(`Session ${sessionId} marked as abandoned`);

    return session;
  }

  /**
   * Đánh dấu session có lỗi
   */
  async markSessionError(
    sessionId: string,
    error: string,
  ): Promise<EmotionSession> {
    const session = await this.getSession(sessionId);

    const endedAt = new Date();
    
    // ✅ FIX: Dùng Math.max để đảm bảo >= 0
    const durationSeconds = Math.max(
      0,
      Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000)
    );

    session.status = SessionStatus.ERROR;
    session.endedAt = endedAt;
    session.durationSeconds = durationSeconds;

    await this.sessionRepository.save(session);

    this.logger.error(`Session ${sessionId} marked as error: ${error}`);

    return session;
  }

  /**
   * Lấy danh sách session của user (cho dashboard)
   */
  async getUserSessions(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
      status?: SessionStatus;
      startDate?: Date;
      endDate?: Date;
    },
  ): Promise<{ sessions: EmotionSession[]; total: number }> {
    const queryBuilder = this.sessionRepository
      .createQueryBuilder('session')
      .where('session.userId = :userId', { userId })
      .leftJoinAndSelect('session.summary', 'summary')
      .orderBy('session.startedAt', 'DESC');

    if (options?.status) {
      queryBuilder.andWhere('session.status = :status', {
        status: options.status,
      });
    }

    if (options?.startDate) {
      queryBuilder.andWhere('session.startedAt >= :startDate', {
        startDate: options.startDate,
      });
    }

    if (options?.endDate) {
      queryBuilder.andWhere('session.startedAt <= :endDate', {
        endDate: options.endDate,
      });
    }

    const total = await queryBuilder.getCount();

    if (options?.limit) {
      queryBuilder.limit(options.limit);
    }

    if (options?.offset) {
      queryBuilder.offset(options.offset);
    }

    const sessions = await queryBuilder.getMany();

    return { sessions, total };
  }

  /**
   * Lấy completed sessions trong khoảng thời gian (cho tính trend)
   */
  async getCompletedSessionsInRange(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<EmotionSession[]> {
    return this.sessionRepository.find({
      where: {
        userId,
        status: SessionStatus.COMPLETED,
        startedAt: Not(IsNull()),
        endedAt: Not(IsNull()),
      },
      relations: ['summary'],
      order: { startedAt: 'ASC' },
    });
  }

  /**
   * Xóa session và toàn bộ dữ liệu liên quan (cascade)
   */
  async deleteSession(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    await this.sessionRepository.remove(session);
    this.logger.log(`Session ${sessionId} deleted`);
  }

  /**
   * Tự động abandon các session cũ quá lâu (cleanup job)
   */
  async cleanupStaleSessions(hoursThreshold: number = 24): Promise<number> {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hoursThreshold);

    const staleSessions = await this.sessionRepository.find({
      where: {
        status: SessionStatus.ACTIVE,
        startedAt: Not(IsNull()),
      },
    });

    const toAbandon = staleSessions.filter(
      (s) => s.startedAt < cutoffTime,
    );

    for (const session of toAbandon) {
      await this.abandonSession(session.id);
    }

    this.logger.log(`Cleaned up ${toAbandon.length} stale sessions`);

    return toAbandon.length;
  }
}