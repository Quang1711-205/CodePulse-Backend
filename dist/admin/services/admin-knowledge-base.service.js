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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminKnowledgeBaseService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("axios");
const lesson_entity_1 = require("../../entities/lesson.entity");
const common_mistakes_entity_1 = require("../../entities/common-mistakes.entity");
function mapItem(kb) {
    return {
        kb_id: kb.id,
        question_keywords: kb.title,
        answer_preview: kb.content?.substring(0, 150) ?? '',
        answer_content: kb.content,
        category: kb.category,
        programming_language: kb.language,
        difficulty_level: kb.difficulty,
        source_type: kb.source,
        content_type: kb.content_type,
        tags: kb.tags ?? [],
        usage_count: kb.usage_count ?? 0,
        confidence_score: kb.quality_score ?? 1.0,
        is_active: true,
        created_at: kb.created_at,
        updated_at: kb.updated_at,
        feedback_positive: 0,
        feedback_negative: 0,
        success_rate: null,
    };
}
let AdminKnowledgeBaseService = class AdminKnowledgeBaseService {
    constructor(lessonRepo, mistakeRepo) {
        this.lessonRepo = lessonRepo;
        this.mistakeRepo = mistakeRepo;
        this.FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:9001';
    }
    async getAllKnowledge(page = 1, limit = 20, filters) {
        const params = {
            page,
            page_size: limit,
        };
        if (filters?.category)
            params.category = filters.category;
        if (filters?.language)
            params.language = filters.language;
        if (filters?.difficulty)
            params.difficulty = filters.difficulty;
        if (filters?.sourceType)
            params.content_type = filters.sourceType;
        if (filters?.search)
            params.search = filters.search;
        const res = await axios_1.default.get(`${this.FASTAPI_URL}/knowledge`, { params });
        const r = res.data;
        return {
            success: true,
            data: (r.data ?? []).map(mapItem),
            pagination: {
                page: r.pagination.page,
                limit,
                total: r.pagination.total_items,
                totalPages: r.pagination.total_pages,
            },
        };
    }
    async getKnowledgeById(id) {
        const res = await axios_1.default.get(`${this.FASTAPI_URL}/knowledge/${id}`);
        const kb = res.data?.data;
        if (!kb)
            throw new common_1.NotFoundException(`Không tìm thấy knowledge ID ${id}`);
        return { success: true, data: mapItem(kb) };
    }
    async createKnowledge(dto) {
        const body = {
            title: dto.questionKeywords,
            content: dto.answerContent,
            category: dto.category ?? 'general',
            source: dto.sourceType ?? 'manual',
            content_type: dto.sourceType ?? 'manual',
            language: dto.programmingLanguage ?? 'java',
            difficulty: dto.difficultyLevel ?? 'beginner',
            tags: dto.tags ?? [],
            quality_score: 1.0,
        };
        const res = await axios_1.default.post(`${this.FASTAPI_URL}/knowledge`, body);
        const kb = res.data?.data;
        return {
            success: true,
            message: 'Tạo knowledge thành công',
            data: mapItem(kb),
        };
    }
    async updateKnowledge(id, dto) {
        const body = {};
        if (dto.questionKeywords !== undefined)
            body.title = dto.questionKeywords;
        if (dto.answerContent !== undefined)
            body.content = dto.answerContent;
        if (dto.category !== undefined)
            body.category = dto.category;
        if (dto.programmingLanguage !== undefined)
            body.language = dto.programmingLanguage;
        if (dto.difficultyLevel !== undefined)
            body.difficulty = dto.difficultyLevel;
        if (dto.sourceType !== undefined) {
            body.source = dto.sourceType;
            body.content_type = dto.sourceType;
        }
        if (dto.tags !== undefined)
            body.tags = dto.tags;
        const res = await axios_1.default.put(`${this.FASTAPI_URL}/knowledge/${id}`, body);
        const kb = res.data?.data;
        return {
            success: true,
            message: 'Cập nhật knowledge thành công',
            data: mapItem(kb),
        };
    }
    async deleteKnowledge(id) {
        try {
            await axios_1.default.delete(`${this.FASTAPI_URL}/knowledge/${id}`);
            return { success: true, message: 'Xóa knowledge thành công' };
        }
        catch (error) {
            return {
                success: false,
                message: 'FastAPI chưa hỗ trợ xóa. Vui lòng thêm route DELETE /knowledge/{id} vào main.py',
            };
        }
    }
    async getKnowledgeStats() {
        const [summaryRes, detailRes] = await Promise.all([
            axios_1.default.get(`${this.FASTAPI_URL}/knowledge/stats/summary`),
            axios_1.default.get(`${this.FASTAPI_URL}/knowledge/stats/detailed`),
        ]);
        const summary = summaryRes.data?.data ?? {};
        const detail = detailRes.data?.data ?? {};
        return {
            success: true,
            data: {
                total: summary.total_knowledge ?? 0,
                active: summary.total_knowledge ?? 0,
                totalUsage: 0,
                bySourceType: this.arrayToObject(detail.by_content_type ?? []),
                byLanguage: detail.by_language ?? [],
                byDifficulty: detail.by_difficulty ?? [],
            },
        };
    }
    async getTopKnowledge(limit = 10) {
        const res = await axios_1.default.get(`${this.FASTAPI_URL}/knowledge`, {
            params: { page: 1, page_size: limit },
        });
        const items = (res.data?.data ?? []).map((kb) => ({
            kb_id: kb.id,
            title: kb.title,
            question_keywords: kb.title,
            category: kb.category,
            usage_count: 0,
            confidence_score: kb.quality_score ?? 1.0,
        }));
        return { success: true, data: items };
    }
    async testKnowledge(id, testQuestion) {
        try {
            const res = await axios_1.default.get(`${this.FASTAPI_URL}/knowledge/search`, {
                params: { query: testQuestion, top_k: 3 },
            });
            return {
                success: true,
                data: {
                    answer: `Tìm thấy ${res.data?.total_results ?? 0} kết quả liên quan`,
                    results: res.data?.data ?? [],
                    relevanceScore: res.data?.data?.[0]?.score ?? 0,
                },
            };
        }
        catch (error) {
            return { success: false, message: 'Test thất bại', error: error.message };
        }
    }
    async rateKnowledge(id, isPositive) {
        return {
            success: true,
            message: 'Đã ghi nhận đánh giá (FastAPI chưa hỗ trợ lưu rating)',
            data: { feedback_positive: isPositive ? 1 : 0, feedback_negative: isPositive ? 0 : 1 },
        };
    }
    async syncFromLessons() {
        const lessons = await this.lessonRepo.find({
            where: { is_active: true },
            relations: ['section'],
        });
        let created = 0;
        let skipped = 0;
        for (const lesson of lessons) {
            try {
                await axios_1.default.post(`${this.FASTAPI_URL}/knowledge`, {
                    title: lesson.lesson_title,
                    content: lesson.lesson_content ?? lesson.lesson_title,
                    category: 'lesson',
                    source: 'lesson',
                    content_type: 'lesson',
                    language: 'java',
                    difficulty: 'beginner',
                    tags: [],
                    quality_score: 0.9,
                    metadata: { lesson_id: lesson.lesson_id },
                });
                created++;
            }
            catch {
                skipped++;
            }
        }
        return {
            success: true,
            message: `Sync Lessons hoàn tất: ${created} tạo mới, ${skipped} bỏ qua`,
            data: { created, updated: 0 },
        };
    }
    async syncFromExercises() {
        const mistakes = await this.mistakeRepo.find({
            relations: ['exercise'],
        });
        let created = 0;
        let skipped = 0;
        for (const mistake of mistakes) {
            const exercise = mistake.exercise;
            if (!exercise)
                continue;
            const content = `**Lỗi phổ biến:** ${mistake.mistake_description}\n\n**Cách sửa:** ${mistake.correction_hint ?? 'Kiểm tra lại logic'}`;
            try {
                await axios_1.default.post(`${this.FASTAPI_URL}/knowledge`, {
                    title: `Lỗi: ${exercise.exercise_title} - ${mistake.mistake_description}`,
                    content,
                    category: 'common_mistake',
                    source: 'exercise',
                    content_type: 'exercise',
                    language: 'java',
                    difficulty: exercise.difficulty ?? 'intermediate',
                    tags: ['common_mistake'],
                    quality_score: 0.8,
                    metadata: { exercise_id: exercise.exercise_id, mistake_id: mistake.mistake_id },
                });
                created++;
            }
            catch {
                skipped++;
            }
        }
        return {
            success: true,
            message: `Sync Exercises hoàn tất: ${created} tạo mới, ${skipped} bỏ qua`,
            data: { created, updated: 0 },
        };
    }
    arrayToObject(arr) {
        if (!Array.isArray(arr))
            return {};
        return arr.reduce((acc, item) => {
            acc[item.name] = item.count;
            return acc;
        }, {});
    }
};
exports.AdminKnowledgeBaseService = AdminKnowledgeBaseService;
exports.AdminKnowledgeBaseService = AdminKnowledgeBaseService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(common_mistakes_entity_1.CommonMistake)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AdminKnowledgeBaseService);
//# sourceMappingURL=admin-knowledge-base.service.js.map