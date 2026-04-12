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
var OnboardingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnboardingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const onboarding_question_entity_1 = require("./entities/onboarding-question.entity");
const user_onboarding_answer_entity_1 = require("./entities/user-onboarding-answer.entity");
const user_roadmap_entity_1 = require("./entities/user-roadmap.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
const course_section_entity_1 = require("../course_premium/entities/course-section.entity");
let OnboardingService = OnboardingService_1 = class OnboardingService {
    constructor(questionRepo, answerRepo, roadmapRepo, courseRepo, sectionRepo, premiumDS) {
        this.questionRepo = questionRepo;
        this.answerRepo = answerRepo;
        this.roadmapRepo = roadmapRepo;
        this.courseRepo = courseRepo;
        this.sectionRepo = sectionRepo;
        this.premiumDS = premiumDS;
        this.logger = new common_1.Logger(OnboardingService_1.name);
    }
    async getQuestions(courseId) {
        const questions = await this.questionRepo.find({
            where: { course_id: courseId, is_active: 1 },
            order: { display_order: 'ASC' },
        });
        if (!questions.length) {
            throw new common_1.NotFoundException(`Khóa học này chưa có câu hỏi onboarding (course_id=${courseId}). Vui lòng liên hệ admin.`);
        }
        return questions.map((q) => ({
            question_id: q.question_id,
            question_text: q.question_text,
            hint_text: q.hint_text,
            answer_type: q.answer_type,
            section_id: q.section_id ?? null,
            question_group: q.question_group ?? 'preference',
            display_order: q.display_order,
            options: q.options
                .sort((a, b) => a.display_order - b.display_order)
                .map((o) => ({
                option_id: o.option_id,
                option_text: o.option_text,
                emoji: o.emoji,
                value_key: o.value_key,
                roadmap_action: o.roadmap_action ?? null,
            })),
        }));
    }
    async getOnboardingStatus(userId, courseId) {
        const answer = await this.answerRepo.findOne({
            where: { user_id: userId, course_id: courseId },
            order: { version: 'DESC' },
        });
        const roadmapCount = await this.roadmapRepo.count({
            where: { user_id: userId, course_id: courseId },
        });
        return {
            has_completed_quiz: !!answer,
            version: answer?.version ?? 0,
            completed_at: answer?.completed_at ?? null,
            has_roadmap: roadmapCount > 0,
            answers: answer?.answers_json ?? null,
        };
    }
    async submitQuiz(courseId, dto) {
        const course = await this.courseRepo.findOne({
            where: { course_id: courseId, is_active: 1 },
        });
        if (!course)
            throw new common_1.NotFoundException('Khóa học không tồn tại');
        const sections = await this.sectionRepo.find({
            where: { course_id: courseId, is_active: 1 },
            order: { display_order: 'ASC' },
        });
        const knowledgeMap = dto.knowledge ?? {};
        const prevAnswer = await this.answerRepo.findOne({
            where: { user_id: dto.user_id, course_id: courseId },
            order: { version: 'DESC' },
        });
        const newVersion = (prevAnswer?.version ?? 0) + 1;
        const hoursMultiplier = {
            '30m': 1.5,
            '1h': 1.2,
            '2h': 1.0,
            '3h': 0.75,
        };
        const multiplier = hoursMultiplier[dto.time] ?? 1.0;
        const roadmapRows = sections.map((section, idx) => {
            const key = `section_${section.section_id}`;
            const answer = knowledgeMap[key];
            let initialStatus = answer?.roadmap_action ?? 'normal';
            const baseHours = Number(section.estimated_hours) || 0;
            const estHours = initialStatus !== 'skip'
                ? parseFloat((baseHours * multiplier).toFixed(2))
                : null;
            return {
                user_id: dto.user_id,
                course_id: courseId,
                section_id: section.section_id,
                initial_status: initialStatus,
                current_status: initialStatus,
                priority_order: initialStatus === 'focus' ? idx + 1 : 99,
                estimated_hours: estHours,
                last_updated_reason: 'quiz_onboarding',
            };
        });
        await this.premiumDS.transaction(async (em) => {
            const answerRow = em.create(user_onboarding_answer_entity_1.UserOnboardingAnswer, {
                user_id: dto.user_id,
                course_id: courseId,
                answers_json: {
                    goal: dto.goal,
                    time: dto.time,
                    style: dto.style,
                    knowledge: dto.knowledge ?? {},
                },
                version: newVersion,
            });
            await em.save(answerRow);
            for (const row of roadmapRows) {
                await em
                    .createQueryBuilder()
                    .insert()
                    .into(user_roadmap_entity_1.UserRoadmap)
                    .values(row)
                    .orUpdate(['initial_status', 'current_status', 'priority_order',
                    'estimated_hours', 'last_updated_reason'], ['user_id', 'section_id'])
                    .execute();
            }
        });
        this.logger.log(`[onboarding] userId=${dto.user_id} courseId=${courseId} ` +
            `version=${newVersion} knowledge_sections=${Object.keys(dto.knowledge ?? {}).length}`);
        return this.getRoadmap(dto.user_id, courseId);
    }
    async getRoadmap(userId, courseId) {
        const roadmaps = await this.roadmapRepo.find({
            where: { user_id: userId, course_id: courseId },
            relations: ['section'],
            order: { priority_order: 'ASC' },
        });
        if (!roadmaps.length) {
            throw new common_1.NotFoundException('Chưa có lộ trình. Vui lòng hoàn thành quiz trước.');
        }
        const focusSections = roadmaps.filter((r) => r.current_status === 'focus');
        const normalSections = roadmaps.filter((r) => r.current_status === 'normal');
        const skipSections = roadmaps.filter((r) => r.current_status === 'skip');
        const totalFocusHours = focusSections.reduce((sum, r) => sum + (Number(r.estimated_hours) || 0), 0);
        return {
            course_id: courseId,
            user_id: userId,
            summary: {
                total_sections: roadmaps.length,
                focus_count: focusSections.length,
                normal_count: normalSections.length,
                skip_count: skipSections.length,
                total_focus_hours: parseFloat(totalFocusHours.toFixed(1)),
            },
            sections: roadmaps.map((r) => ({
                roadmap_id: r.roadmap_id,
                section_id: r.section_id,
                section_name: r.section?.section_name,
                topic_tag: r.section?.topic_tag,
                display_order: r.section?.display_order,
                initial_status: r.initial_status,
                current_status: r.current_status,
                estimated_hours: r.estimated_hours,
                mastery_score: r.mastery_score,
                priority_order: r.priority_order,
                is_locked: !!r.is_locked,
                badge: this._getStatusBadge(r.current_status),
            })),
        };
    }
    async confirmRoadmap(userId, courseId, skipPlacement) {
        const count = await this.roadmapRepo.count({
            where: { user_id: userId, course_id: courseId },
        });
        if (!count)
            throw new common_1.NotFoundException('Chưa có lộ trình để xác nhận');
        this.logger.log(`[onboarding] userId=${userId} courseId=${courseId} ` +
            `skipPlacement=${skipPlacement}`);
        return {
            confirmed: true,
            skip_placement: skipPlacement,
            message: skipPlacement
                ? 'Lộ trình đã lưu. Bắt đầu học thôi!'
                : 'Sẵn sàng! Làm bài test để lộ trình chính xác hơn.',
            redirect_to: skipPlacement
                ? `/learn/${courseId}`
                : `/assessment/placement/${courseId}`,
        };
    }
    _getStatusBadge(status) {
        const map = {
            focus: { color: 'blue', label: 'Ưu tiên' },
            normal: { color: 'gray', label: 'Cần học' },
            skip: { color: 'gray', label: 'Có thể bỏ qua' },
            weak: { color: 'red', label: 'Cần ôn lại' },
            needs_review: { color: 'orange', label: 'Nên xem lại' },
            strong: { color: 'green', label: 'Đã thành thạo' },
        };
        return map[status] ?? { color: 'gray', label: status };
    }
};
exports.OnboardingService = OnboardingService;
exports.OnboardingService = OnboardingService = OnboardingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(onboarding_question_entity_1.OnboardingQuestion, 'premium')),
    __param(1, (0, typeorm_1.InjectRepository)(user_onboarding_answer_entity_1.UserOnboardingAnswer, 'premium')),
    __param(2, (0, typeorm_1.InjectRepository)(user_roadmap_entity_1.UserRoadmap, 'premium')),
    __param(3, (0, typeorm_1.InjectRepository)(course_entity_1.Course, 'premium')),
    __param(4, (0, typeorm_1.InjectRepository)(course_section_entity_1.CourseSection, 'premium')),
    __param(5, (0, typeorm_1.InjectDataSource)('premium')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], OnboardingService);
//# sourceMappingURL=onboarding.service.js.map