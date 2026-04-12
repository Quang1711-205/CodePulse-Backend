"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var InterventionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InterventionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Intervention_log_entity_1 = require("../entities/Intervention-log.entity");
const Mentals_healths_alert_entity_1 = require("../entities/Mentals-healths-alert.entity");
let InterventionService = InterventionService_1 = class InterventionService {
    constructor(interventionRepo) {
        this.interventionRepo = interventionRepo;
        this.logger = new common_1.Logger(InterventionService_1.name);
    }
    async createInterventionFromAlert(alert) {
        const intervention = this.mapAlertToIntervention(alert);
        const log = this.interventionRepo.create({
            userId: alert.userId,
            alertId: alert.id,
            interventionType: intervention.type,
            status: Intervention_log_entity_1.InterventionStatus.SENT,
            message: intervention.message,
            content: intervention.content,
            deliveryChannel: 'in-app',
        });
        await this.interventionRepo.save(log);
        this.logger.log(`Intervention created for user ${alert.userId}: ${intervention.type}`);
        return log;
    }
    mapAlertToIntervention(alert) {
        switch (alert.alertType) {
            case Mentals_healths_alert_entity_1.AlertType.STRESS_SPIKE:
                return {
                    type: Intervention_log_entity_1.InterventionType.STRESS_RELIEF,
                    message: '💆 Mức căng thẳng cao - Hãy nghỉ ngơi ngay!',
                    content: {
                        title: 'Kỹ thuật giảm stress nhanh',
                        description: 'Bạn đang trong trạng thái căng thẳng cao. Thử các kỹ thuật này:',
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
            case Mentals_healths_alert_entity_1.AlertType.PROLONGED_NEGATIVE:
                return {
                    type: Intervention_log_entity_1.InterventionType.SEEK_HELP,
                    message: '🆘 Bạn đang gặp khó khăn - Đừng ngần ngại tìm kiếm hỗ trợ!',
                    content: {
                        title: 'Tìm kiếm hỗ trợ học tập',
                        description: 'Bạn đã cố gắng rất nhiều nhưng vẫn khó khăn. Đây là những nguồn hỗ trợ:',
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
            case Mentals_healths_alert_entity_1.AlertType.LOW_FOCUS:
                return {
                    type: Intervention_log_entity_1.InterventionType.FOCUS_TECHNIQUE,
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
            case Mentals_healths_alert_entity_1.AlertType.BURNOUT_RISK:
                return {
                    type: Intervention_log_entity_1.InterventionType.PROFESSIONAL_REFERRAL,
                    message: '⚠️ Nguy cơ kiệt sức cao - Cần nghỉ ngơi và tìm kiếm hỗ trợ!',
                    content: {
                        title: 'Phòng ngừa burnout',
                        description: 'Bạn có dấu hiệu nguy cơ kiệt sức. Hãy hành động ngay:',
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
            case Mentals_healths_alert_entity_1.AlertType.DECLINING_MENTAL_HEALTH:
                return {
                    type: Intervention_log_entity_1.InterventionType.PROFESSIONAL_REFERRAL,
                    message: '📉 Sức khỏe tinh thần đang giảm sút - Hãy quan tâm đến bản thân!',
                    content: {
                        title: 'Chăm sóc sức khỏe tinh thần',
                        description: 'Chúng tôi nhận thấy sức khỏe tinh thần của bạn đang giảm:',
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
            case Mentals_healths_alert_entity_1.AlertType.CONSISTENT_STRUGGLE:
                return {
                    type: Intervention_log_entity_1.InterventionType.RESOURCE_SUGGESTION,
                    message: '📚 Gặp khó khăn liên tục - Thử thay đổi cách tiếp cận!',
                    content: {
                        title: 'Thay đổi phương pháp học',
                        description: 'Bạn đang gặp khó khăn với chủ đề này. Hãy thử:',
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
            case Mentals_healths_alert_entity_1.AlertType.AVOIDANCE_PATTERN:
                return {
                    type: Intervention_log_entity_1.InterventionType.ENCOURAGEMENT,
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
            case Mentals_healths_alert_entity_1.AlertType.EMOTIONAL_INSTABILITY:
                return {
                    type: Intervention_log_entity_1.InterventionType.STRESS_RELIEF,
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
                    type: Intervention_log_entity_1.InterventionType.ENCOURAGEMENT,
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
    async markAsViewed(interventionId) {
        await this.interventionRepo.update(interventionId, {
            status: Intervention_log_entity_1.InterventionStatus.VIEWED,
            viewedAt: new Date(),
        });
    }
    async markAsEngaged(interventionId) {
        await this.interventionRepo.update(interventionId, {
            status: Intervention_log_entity_1.InterventionStatus.ENGAGED,
            engagedAt: new Date(),
        });
    }
    async markAsCompleted(interventionId) {
        await this.interventionRepo.update(interventionId, {
            status: Intervention_log_entity_1.InterventionStatus.COMPLETED,
            completedAt: new Date(),
        });
    }
    async submitFeedback(interventionId, rating, feedback) {
        await this.interventionRepo.update(interventionId, {
            effectivenessRating: rating,
            userFeedback: feedback || null,
        });
        this.logger.log(`Feedback received for intervention ${interventionId}: ${rating}/5`);
    }
    async getUserInterventions(userId, limit = 20) {
        return this.interventionRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
        });
    }
    async getInterventionEffectiveness(userId) {
        const interventions = await this.getUserInterventions(userId, 100);
        const totalSent = interventions.length;
        const viewed = interventions.filter((i) => i.status === Intervention_log_entity_1.InterventionStatus.VIEWED ||
            i.status === Intervention_log_entity_1.InterventionStatus.ENGAGED ||
            i.status === Intervention_log_entity_1.InterventionStatus.COMPLETED).length;
        const engaged = interventions.filter((i) => i.status === Intervention_log_entity_1.InterventionStatus.ENGAGED ||
            i.status === Intervention_log_entity_1.InterventionStatus.COMPLETED).length;
        const completed = interventions.filter((i) => i.status === Intervention_log_entity_1.InterventionStatus.COMPLETED).length;
        const rated = interventions.filter((i) => i.effectivenessRating !== null);
        const avgRating = rated.length > 0
            ? rated.reduce((sum, i) => sum + i.effectivenessRating, 0) /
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
};
exports.InterventionService = InterventionService;
exports.InterventionService = InterventionService = InterventionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(Intervention_log_entity_1.InterventionLog, 'emotionDB')),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InterventionService);
//# sourceMappingURL=Intervention.service.js.map