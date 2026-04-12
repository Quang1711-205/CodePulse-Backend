// src/modules/emotion-analytics/services/emotion-snapshot.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  EmotionSnapshot,
  EmotionType,
  EmotionStrength,
} from '../entities/emotion-snapshot.entity';
import { EmotionSessionService } from './emotion-session.service';
import { AiPredictionResponse } from './emotion-ai.service';

export interface CreateSnapshotDto {
  sessionId: string;
  aiResult: AiPredictionResponse;
  bufferSize?: number;
}

@Injectable()
export class EmotionSnapshotService {
  private readonly logger = new Logger(EmotionSnapshotService.name);

  constructor(
    @InjectRepository(EmotionSnapshot, 'emotionDB')
    private readonly snapshotRepository: Repository<EmotionSnapshot>,
    private readonly sessionService: EmotionSessionService,
  ) {}

  /**
   * Lưu kết quả phân tích AI vào snapshot
   * Được gọi mỗi khi AI trả về prediction (3-5s/lần)
   */
  async createSnapshot(dto: CreateSnapshotDto): Promise<EmotionSnapshot> {
    const { sessionId, aiResult, bufferSize } = dto;

    const isReliable = this.validateAiResult(aiResult);
  
    if (!isReliable) {
      this.logger.warn(
        `Low confidence AI result: confidence=${aiResult.confidence}, stability=${aiResult.stability}`
      );
    }

    // Lấy session để tính elapsed time
    const session = await this.sessionService.getSession(sessionId);

    const now = new Date();
    const elapsedSeconds =
      (now.getTime() - session.startedAt.getTime()) / 1000;

    // Map AI response to snapshot entity
    const snapshot = this.snapshotRepository.create({
      sessionId,
      emotion: aiResult.emotion as EmotionType,
      emotionVi: aiResult.emotion_vi,
      confidence: aiResult.confidence,
      stability: aiResult.stability,
      strength: aiResult.strength as EmotionStrength,
      isReliable: isReliable,
      probabilities: aiResult.probabilities,
      timestamp: new Date(aiResult.timestamp * 1000), // Unix -> Date
      elapsedSeconds: parseFloat(elapsedSeconds.toFixed(3)),
      bufferSize: bufferSize || null,
    });

    const savedSnapshot = await this.snapshotRepository.save(snapshot);

    // Cập nhật metadata session
    await this.sessionService.updateSessionMetadata(sessionId, {
      lastSnapshotAt: savedSnapshot.timestamp,
      totalSnapshots: session.totalSnapshots + 1,
    });

    this.logger.debug(
      `Snapshot created for session ${sessionId}: ${aiResult.emotion} (${(aiResult.confidence * 100).toFixed(1)}%)`,
    );

    return savedSnapshot;
  }

  /**
   * Lấy tất cả snapshots của session (để tính summary)
   */
  async getSessionSnapshots(sessionId: string): Promise<EmotionSnapshot[]> {
    // return this.snapshotRepository.find({
    //   where: { sessionId },
    //   order: { elapsedSeconds: 'ASC' },
    // });

    const snapshots = await this.snapshotRepository.find({
    where: { sessionId },
    order: { timestamp: 'ASC' }
  });
  
  // ✅ THAY ĐỔI: Luôn return array, không throw exception
  return snapshots || [];
  }

  /**
   * Lấy snapshots mới nhất của session
   */
  async getRecentSnapshots(
    sessionId: string,
    limit: number = 10,
  ): Promise<EmotionSnapshot[]> {
    return this.snapshotRepository.find({
      where: { sessionId },
      order: { elapsedSeconds: 'DESC' },
      take: limit,
    });
  }

  /**
   * Lấy snapshots trong khoảng thời gian cụ thể
   */
  async getSnapshotsInTimeRange(
    sessionId: string,
    startSeconds: number,
    endSeconds: number,
  ): Promise<EmotionSnapshot[]> {
    return this.snapshotRepository
      .createQueryBuilder('snapshot')
      .where('snapshot.sessionId = :sessionId', { sessionId })
      .andWhere('snapshot.elapsedSeconds >= :startSeconds', { startSeconds })
      .andWhere('snapshot.elapsedSeconds <= :endSeconds', { endSeconds })
      .orderBy('snapshot.elapsedSeconds', 'ASC')
      .getMany();
  }

  /**
   * Lấy snapshots theo emotion type
   */
  async getSnapshotsByEmotion(
    sessionId: string,
    emotion: EmotionType,
  ): Promise<EmotionSnapshot[]> {
    return this.snapshotRepository.find({
      where: { sessionId, emotion },
      order: { elapsedSeconds: 'ASC' },
    });
  }

  /**
   * Lấy reliable snapshots (confidence & stability cao)
   */
  async getReliableSnapshots(
    sessionId: string,
  ): Promise<EmotionSnapshot[]> {
    return this.snapshotRepository.find({
      where: {
        sessionId,
        isReliable: true,
      },
      order: { elapsedSeconds: 'ASC' },
    });
  }

  /**
   * Đếm số snapshot theo emotion
   */
  async countSnapshotsByEmotion(
    sessionId: string,
  ): Promise<Record<EmotionType, number>> {
    const snapshots = await this.getSessionSnapshots(sessionId);

    const counts = {
      [EmotionType.NEGATIVE]: 0,
      [EmotionType.NEUTRAL]: 0,
      [EmotionType.POSITIVE]: 0,
    };

    for (const snapshot of snapshots) {
      counts[snapshot.emotion]++;
    }

    return counts;
  }

  /**
   * Tính trung bình confidence và stability
   */
  async calculateAverageMetrics(sessionId: string): Promise<{
    avgConfidence: number;
    avgStability: number;
    reliabilityRate: number;
  }> {
    const snapshots = await this.getSessionSnapshots(sessionId);

    if (snapshots.length === 0) {
      return {
        avgConfidence: 0,
        avgStability: 0,
        reliabilityRate: 0,
      };
    }

    const sumConfidence = snapshots.reduce(
      (sum, s) => sum + Number(s.confidence),
      0,
    );
    const sumStability = snapshots.reduce(
      (sum, s) => sum + Number(s.stability),
      0,
    );
    const reliableCount = snapshots.filter((s) => s.isReliable).length;

    return {
      avgConfidence: sumConfidence / snapshots.length,
      avgStability: sumStability / snapshots.length,
      reliabilityRate: reliableCount / snapshots.length,
    };
  }

  /**
   * Phát hiện emotion changes (số lần đổi cảm xúc)
   */
  async detectEmotionChanges(sessionId: string): Promise<number> {
    const snapshots = await this.getSessionSnapshots(sessionId);

    if (snapshots.length < 2) {
      return 0;
    }

    let changes = 0;
    for (let i = 1; i < snapshots.length; i++) {
      if (snapshots[i].emotion !== snapshots[i - 1].emotion) {
        changes++;
      }
    }

    return changes;
  }

  /**
   * Tính emotional volatility (độ dao động)
   * Dựa trên standard deviation của confidence scores
   */
  async calculateVolatility(sessionId: string): Promise<number> {
    const snapshots = await this.getSessionSnapshots(sessionId);

    if (snapshots.length < 2) {
      return 0;
    }

    const confidences = snapshots.map((s) => Number(s.confidence));
    const mean =
      confidences.reduce((sum, c) => sum + c, 0) / confidences.length;

    const variance =
      confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) /
      confidences.length;

    const stdDev = Math.sqrt(variance);

    // Normalize to 0-1 range (assume max std dev = 0.5)
    return Math.min(stdDev / 0.5, 1);
  }

  /**
   * Tìm peak moments (top tích cực nhất)
   */
  async findPeakMoments(
    sessionId: string,
    limit: number = 5,
  ): Promise<
    Array<{
      timestamp: number;
      emotion: string;
      confidence: number;
      elapsedSeconds: number;
    }>
  > {
    const snapshots = await this.snapshotRepository
      .createQueryBuilder('snapshot')
      .where('snapshot.sessionId = :sessionId', { sessionId })
      .andWhere('snapshot.emotion = :emotion', {
        emotion: EmotionType.POSITIVE,
      })
      .orderBy('snapshot.confidence', 'DESC')
      .addOrderBy('snapshot.stability', 'DESC')
      .limit(limit)
      .getMany();

    return snapshots.map((s) => ({
      timestamp: s.timestamp.getTime() / 1000,
      emotion: s.emotion,
      confidence: Number(s.confidence),
      elapsedSeconds: Number(s.elapsedSeconds),
    }));
  }

  /**
   * Tìm struggle moments (top khó khăn nhất)
   */
  async findStruggleMoments(
    sessionId: string,
    limit: number = 5,
  ): Promise<
    Array<{
      timestamp: number;
      emotion: string;
      confidence: number;
      elapsedSeconds: number;
    }>
  > {
    const snapshots = await this.snapshotRepository
      .createQueryBuilder('snapshot')
      .where('snapshot.sessionId = :sessionId', { sessionId })
      .andWhere('snapshot.emotion = :emotion', {
        emotion: EmotionType.NEGATIVE,
      })
      .orderBy('snapshot.confidence', 'DESC')
      .addOrderBy('snapshot.stability', 'DESC')
      .limit(limit)
      .getMany();

    return snapshots.map((s) => ({
      timestamp: s.timestamp.getTime() / 1000,
      emotion: s.emotion,
      confidence: Number(s.confidence),
      elapsedSeconds: Number(s.elapsedSeconds),
    }));
  }

  /**
   * Xóa snapshots của session (cascade sẽ tự động xóa khi xóa session)
   */
  async deleteSessionSnapshots(sessionId: string): Promise<void> {
    await this.snapshotRepository.delete({ sessionId });
    this.logger.log(`Snapshots deleted for session ${sessionId}`);
  }

  /**
 * Tạo nhiều snapshots cùng lúc (batch)
 */
async createSnapshotBatch(dto: {
  sessionId: string;
  aiResults: AiPredictionResponse[];
}): Promise<EmotionSnapshot[]> {
  const { sessionId, aiResults } = dto;

  // Lấy session
  const session = await this.sessionService.getSession(sessionId);

  const now = new Date();
  const snapshots = aiResults.map((aiResult) => {
    const elapsedSeconds =
      (new Date(aiResult.timestamp * 1000).getTime() - 
       session.startedAt.getTime()) / 1000;

    return this.snapshotRepository.create({
      sessionId,
      emotion: aiResult.emotion as EmotionType,
      emotionVi: aiResult.emotion_vi,
      confidence: aiResult.confidence,
      stability: aiResult.stability,
      strength: aiResult.strength as EmotionStrength,
      isReliable: aiResult.is_reliable,
      probabilities: aiResult.probabilities,
      timestamp: new Date(aiResult.timestamp * 1000),
      elapsedSeconds: parseFloat(elapsedSeconds.toFixed(3)),
      bufferSize: null,
    });
  });

  // ✅ Bulk insert (hiệu quả hơn insert từng cái)
  const savedSnapshots = await this.snapshotRepository.save(snapshots);

  // Cập nhật metadata session
  await this.sessionService.updateSessionMetadata(sessionId, {
    lastSnapshotAt: savedSnapshots[savedSnapshots.length - 1].timestamp,
    totalSnapshots: session.totalSnapshots + savedSnapshots.length,
  });

  this.logger.log(
    `Batch created ${savedSnapshots.length} snapshots for session ${sessionId}`,
  );

  return savedSnapshots;
}

/**
   * ✅ THÊM MỚI: Validate AI result quality
   */
  private validateAiResult(aiResult: AiPredictionResponse): boolean {
    const MIN_CONFIDENCE = 0.6;  // 60% confidence
    const MIN_STABILITY = 0.5;   // 50% stability
    
    return (
      aiResult.confidence >= MIN_CONFIDENCE &&
      aiResult.stability >= MIN_STABILITY &&
      aiResult.is_reliable === true
    );
  }
}