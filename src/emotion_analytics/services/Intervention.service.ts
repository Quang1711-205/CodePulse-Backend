import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InterventionLog, InterventionType, InterventionStatus } from '../entities/Intervention-log.entity';
import { MentalHealthAlert, AlertType, AlertSeverity } from '../entities/Mentals-healths-alert.entity';

@Injectable()
export class InterventionService {
  private readonly logger = new Logger(InterventionService.name);

  constructor(
    @InjectRepository(InterventionLog, 'emotionDB')
    private readonly interventionRepo: Repository<InterventionLog>,
  ) {}

  /**
   * Tạo intervention dựa trên alert
   */
  async createInterventionFromAlert(
    alert: MentalHealthAlert,
  ): Promise<InterventionLog> {
    const intervention = this.mapAlertToIntervention(alert);

    const log = this.interventionRepo.create({
      userId: alert.userId,
      alertId: alert.id,
      interventionType: intervention.type,
      status: InterventionStatus.SENT,
      message: intervention.message,
      content: intervention.content,
      deliveryChannel: 'in-app',
    });

    await this.interventionRepo.save(log);

    this.logger.log(
      `Intervention created for user ${alert.userId}: ${intervention.type}`,
    );

    return log;
  }

  /**
   * Map alert type to appropriate intervention
   */
  private mapAlertToIntervention(alert: MentalHealthAlert): {
    type: InterventionType;
    message: string;
    content: any;
  } {
    switch (alert.alertType) {
      case AlertType.STRESS_SPIKE:
        return {
          type: InterventionType.STRESS_RELIEF,
          message: '💆 Mức căng thẳng cao - Hãy nghỉ ngơi ngay!',
          content: {
            title: 'Kỹ thuật giảm stress nhanh',
            description:
              'Bạn đang trong trạng thái căng thẳng cao. Thử các kỹ thuật này:',
            actions: [
              '🧘 Thở sâu: Hít vào 4 giây, giữ 4 giây, thở ra 4 giây (lặp lại 5 lần)',
              '🚶 Đi bộ 10 phút hoặc vận động nhẹ',
              '💧 Uống nước, rửa mặt để tỉnh táo',
              '🎵 Nghe nhạc thư giãn hoặc white noise',
            ],
            resources: [
              {
                type: 'video',
                url: '/resources/breathing-exercises',
                title: 'Video: Bài tập thở giảm stress',
              },
              {
                type: 'article',
                url: '/resources/stress-management',
                title: 'Quản lý stress hiệu quả',
              },
            ],
          },
        };

      case AlertType.PROLONGED_NEGATIVE:
        return {
          type: InterventionType.SEEK_HELP,
          message: '🆘 Bạn đang gặp khó khăn - Đừng ngần ngại tìm kiếm hỗ trợ!',
          content: {
            title: 'Tìm kiếm hỗ trợ học tập',
            description:
              'Bạn đã cố gắng rất nhiều nhưng vẫn khó khăn. Đây là những nguồn hỗ trợ:',
            actions: [
              '👨‍🏫 Đặt câu hỏi với mentor',
              '👥 Tham gia study group',
              '📚 Xem thêm tài liệu giảng dạy khác',
              '🎯 Chia nhỏ bài tập và giải từng phần',
            ],
            resources: [
              {
                type: 'link',
                url: '/mentors',
                title: 'Danh sách Mentors',
              },
              {
                type: 'link',
                url: '/community',
                title: 'Diễn đàn hỏi đáp',
              },
              {
                type: 'link',
                url: '/resources/alternative-learning',
                title: 'Nguồn học thay thế',
              },
            ],
          },
        };

      case AlertType.LOW_FOCUS:
        return {
          type: InterventionType.FOCUS_TECHNIQUE,
          message: '🎯 Độ tập trung thấp - Thử các kỹ thuật này!',
          content: {
            title: 'Cải thiện tập trung',
            description: 'Các kỹ thuật tăng cường focus:',
            actions: [
              '⏲️ Pomodoro: 25 phút tập trung + 5 phút nghỉ',
              '🔇 Tắt thông báo và đóng các tab không cần thiết',
              '🎧 Nghe nhạc lo-fi hoặc white noise',
              '📝 Viết ra mục tiêu cụ thể cho session này',
              '☕ Uống cafe/trà (nếu phù hợp) để tỉnh táo',
            ],
            resources: [
              {
                type: 'tool',
                url: '/tools/pomodoro-timer',
                title: 'Pomodoro Timer',
              },
              {
                type: 'playlist',
                url: '/resources/focus-music',
                title: 'Focus Music Playlist',
              },
            ],
          },
        };

      case AlertType.BURNOUT_RISK:
        return {
          type: InterventionType.PROFESSIONAL_REFERRAL,
          message: '⚠️ Nguy cơ kiệt sức cao - Cần nghỉ ngơi và tìm kiếm hỗ trợ!',
          content: {
            title: 'Phòng ngừa burnout',
            description:
              'Bạn có dấu hiệu nguy cơ kiệt sức. Hãy hành động ngay:',
            actions: [
              '🛑 Nghỉ ngơi hoàn toàn 2-3 ngày',
              '📅 Điều chỉnh lịch học - giảm xuống 3-4 giờ/ngày',
              '🌳 Dành thời gian cho hoạt động ngoài trời',
              '💬 Nói chuyện với người thân hoặc counselor',
              '🏥 Cân nhắc gặp chuyên gia tâm lý nếu cần',
            ],
            resources: [
              {
                type: 'article',
                url: '/resources/burnout-prevention',
                title: 'Hiểu về Burnout và cách phòng ngừa',
              },
              {
                type: 'service',
                url: '/support/counseling',
                title: 'Đăng ký tư vấn tâm lý (miễn phí)',
              },
              {
                type: 'hotline',
                url: 'tel:1800xxxx',
                title: 'Hotline hỗ trợ tâm lý 24/7',
              },
            ],
          },
        };

      case AlertType.DECLINING_MENTAL_HEALTH:
        return {
          type: InterventionType.PROFESSIONAL_REFERRAL,
          message: '📉 Sức khỏe tinh thần đang giảm sút - Hãy quan tâm đến bản thân!',
          content: {
            title: 'Chăm sóc sức khỏe tinh thần',
            description:
              'Chúng tôi nhận thấy sức khỏe tinh thần của bạn đang giảm:',
            actions: [
              '🛌 Đảm bảo ngủ đủ 7-8 giờ mỗi đêm',
              '🥗 Ăn uống lành mạnh và đầy đủ',
              '🏃 Vận động ít nhất 30 phút/ngày',
              '☀️ Tiếp xúc ánh sáng tự nhiên',
              '📞 Kết nối với gia đình, bạn bè',
              '💭 Viết nhật ký hoặc thực hành mindfulness',
            ],
            resources: [
              {
                type: 'guide',
                url: '/resources/mental-health-basics',
                title: 'Hướng dẫn chăm sóc sức khỏe tinh thần',
              },
              {
                type: 'service',
                url: '/support/counseling',
                title: 'Đăng ký tư vấn tâm lý',
              },
            ],
          },
        };

      case AlertType.CONSISTENT_STRUGGLE:
        return {
          type: InterventionType.RESOURCE_SUGGESTION,
          message: '📚 Gặp khó khăn liên tục - Thử thay đổi cách tiếp cận!',
          content: {
            title: 'Thay đổi phương pháp học',
            description:
              'Bạn đang gặp khó khăn với chủ đề này. Hãy thử:',
            actions: [
              '📹 Xem video tutorial thay vì đọc text',
              '👥 Học nhóm hoặc pair programming',
              '📝 Làm bài tập từ dễ đến khó',
              '🔍 Tìm course khác giảng dạy theo cách khác',
              '💡 Học qua project thực tế',
            ],
            resources: [
              {
                type: 'courses',
                url: '/resources/alternative-courses',
                title: 'Khóa học thay thế',
              },
              {
                type: 'community',
                url: '/study-groups',
                title: 'Tham gia Study Group',
              },
            ],
          },
        };

      case AlertType.AVOIDANCE_PATTERN:
        return {
          type: InterventionType.ENCOURAGEMENT,
          message: '💪 Hãy quay lại! Chúng ta cùng vượt qua khó khăn!',
          content: {
            title: 'Lấy lại động lực học tập',
            description: 'Chúng tôi nhận thấy bạn đang tránh học. Hãy:',
            actions: [
              '🎯 Đặt mục tiêu siêu nhỏ (5-10 phút/ngày)',
              '🎁 Tự thưởng cho bản thân khi hoàn thành',
              '👥 Tìm accountability partner',
              '🌱 Bắt đầu lại với bài dễ để build confidence',
              '📅 Lên lịch cụ thể và commit',
            ],
            resources: [
              {
                type: 'article',
                url: '/resources/motivation',
                title: 'Tìm lại động lực học tập',
              },
              {
                type: 'tool',
                url: '/tools/goal-tracker',
                title: 'Goal Tracking Tool',
              },
            ],
          },
        };

      case AlertType.EMOTIONAL_INSTABILITY:
        return {
          type: InterventionType.STRESS_RELIEF,
          message: '🎭 Cảm xúc dao động - Hãy ổn định trạng thái!',
          content: {
            title: 'Ổn định cảm xúc',
            description: 'Kỹ thuật giúp cảm xúc ổn định hơn:',
            actions: [
              '🧘 Mindfulness meditation 5-10 phút',
              '📝 Journaling: viết ra cảm xúc hiện tại',
              '🎨 Hoạt động sáng tạo (vẽ, nhạc, etc)',
              '🌿 Grounding technique: 5-4-3-2-1',
              '💬 Nói chuyện với ai đó',
            ],
            resources: [
              {
                type: 'guide',
                url: '/resources/emotional-regulation',
                title: 'Điều chỉnh cảm xúc',
              },
              {
                type: 'app',
                url: '/tools/meditation-app',
                title: 'Meditation App',
              },
            ],
          },
        };

      default:
        return {
          type: InterventionType.ENCOURAGEMENT,
          message: 'Chúng tôi quan tâm đến trạng thái của bạn',
          content: {
            title: 'Hỗ trợ học tập',
            description: 'Nếu cần hỗ trợ, đừng ngần ngại liên hệ',
            actions: ['Liên hệ support team nếu cần giúp đỡ'],
            resources: [],
          },
        };
    }
  }

  /**
   * Track intervention engagement
   */
  async markAsViewed(interventionId: string): Promise<void> {
    await this.interventionRepo.update(interventionId, {
      status: InterventionStatus.VIEWED,
      viewedAt: new Date(),
    });
  }

  async markAsEngaged(interventionId: string): Promise<void> {
    await this.interventionRepo.update(interventionId, {
      status: InterventionStatus.ENGAGED,
      engagedAt: new Date(),
    });
  }

  async markAsCompleted(interventionId: string): Promise<void> {
    await this.interventionRepo.update(interventionId, {
      status: InterventionStatus.COMPLETED,
      completedAt: new Date(),
    });
  }

  /**
   * User feedback on intervention
   */
  async submitFeedback(
    interventionId: string,
    rating: number,
    feedback?: string,
  ): Promise<void> {
    await this.interventionRepo.update(interventionId, {
      effectivenessRating: rating,
      userFeedback: feedback || null,
    });

    this.logger.log(
      `Feedback received for intervention ${interventionId}: ${rating}/5`,
    );
  }

  /**
   * Get user's intervention history
   */
  async getUserInterventions(
    userId: string,
    limit: number = 20,
  ): Promise<InterventionLog[]> {
    return this.interventionRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get effectiveness metrics
   */
  async getInterventionEffectiveness(userId: string): Promise<{
    totalSent: number;
    viewedRate: number;
    engagedRate: number;
    completedRate: number;
    avgRating: number;
  }> {
    const interventions = await this.getUserInterventions(userId, 100);

    const totalSent = interventions.length;
    const viewed = interventions.filter(
      (i) =>
        i.status === InterventionStatus.VIEWED ||
        i.status === InterventionStatus.ENGAGED ||
        i.status === InterventionStatus.COMPLETED,
    ).length;
    const engaged = interventions.filter(
      (i) =>
        i.status === InterventionStatus.ENGAGED ||
        i.status === InterventionStatus.COMPLETED,
    ).length;
    const completed = interventions.filter(
      (i) => i.status === InterventionStatus.COMPLETED,
    ).length;

    const rated = interventions.filter((i) => i.effectivenessRating !== null);
    const avgRating =
      rated.length > 0
        ? rated.reduce((sum, i) => sum + i.effectivenessRating!, 0) /
          rated.length
        : 0;

    return {
      totalSent,
      viewedRate: totalSent > 0 ? viewed / totalSent : 0,
      engagedRate: totalSent > 0 ? engaged / totalSent : 0,
      completedRate: totalSent > 0 ? completed / totalSent : 0,
      avgRating,
    };
  }
}