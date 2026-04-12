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
var AiChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiChatService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("axios");
const FormData = require("form-data");
const ai_token_usage_entity_1 = require("../entities/ai-token-usage.entity");
const ai_chat_history_entity_1 = require("../entities/ai-chat-history.entity");
let AiChatService = AiChatService_1 = class AiChatService {
    constructor(chatHistoryRepo, tokenUsageRepo) {
        this.chatHistoryRepo = chatHistoryRepo;
        this.tokenUsageRepo = tokenUsageRepo;
        this.logger = new common_1.Logger(AiChatService_1.name);
        this.FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:9001';
    }
    async askAI(dto, userId, files) {
        const startTime = Date.now();
        try {
            if (!dto.question || dto.question.trim().length === 0) {
                throw new common_1.BadRequestException('Question is required');
            }
            const conversationHistory = await this.getRecentHistory(userId, dto.session_id, 5);
            const formData = new FormData();
            formData.append('question', dto.question);
            formData.append('user_id', userId.toString());
            formData.append('mode', dto.mode || 'concise');
            if (dto.session_id) {
                formData.append('session_id', dto.session_id);
            }
            if (conversationHistory.length > 0) {
                formData.append('conversation_history', JSON.stringify(conversationHistory));
            }
            let imageFile = null;
            let documentFile = null;
            if (files && files.length > 0) {
                for (const file of files) {
                    if (file.mimetype.startsWith('image/')) {
                        imageFile = file;
                        formData.append('image', file.buffer, file.originalname);
                    }
                    else {
                        documentFile = file;
                        formData.append('file', file.buffer, file.originalname);
                    }
                }
            }
            this.logger.log(`📤 Calling FastAPI: ${dto.question.substring(0, 50)}...`);
            const response = await axios_1.default.post(`${this.FASTAPI_URL}/chat`, formData, {
                headers: formData.getHeaders(),
                timeout: 60000,
            });
            const fastApiTime = Date.now() - startTime;
            if (!response.data.success) {
                throw new Error('FastAPI returned error');
            }
            const result = response.data;
            this.logger.log(`✅ FastAPI response: ${result.token_usage.total_tokens} tokens, ` +
                `$${result.token_usage.estimated_cost.toFixed(6)}`);
            const savedChat = await this.saveChatHistory({
                userId,
                sessionId: dto.session_id || this.generateSessionId(userId),
                question: dto.question,
                answer: result.answer,
                mode: dto.mode || 'concise',
                tokenUsage: result.token_usage,
                metadata: result.metadata,
                contextQuality: result.context_quality,
                fromCache: result.from_cache,
                hadImage: !!imageFile,
                hadFile: !!documentFile,
                sources: result.sources,
                processingTimeMs: result.metadata.processing_time_ms,
                fastapiResponseTimeMs: fastApiTime,
            });
            await this.updateTokenUsage(userId, result.token_usage, result.from_cache, result.context_quality === 'error');
            return {
                success: true,
                chat_id: savedChat.chat_id,
                session_id: savedChat.session_id,
                answer: result.answer,
                context_quality: result.context_quality,
                from_cache: result.from_cache,
                token_usage: result.token_usage,
                metadata: {
                    ...result.metadata,
                    fastapi_response_time_ms: fastApiTime,
                },
                sources: result.sources,
            };
        }
        catch (error) {
            this.logger.error(`❌ AI Chat error: ${error.message}`, error.stack);
            if (dto.session_id) {
                await this.saveChatHistory({
                    userId,
                    sessionId: dto.session_id,
                    question: dto.question,
                    answer: `Error: ${error.message}`,
                    mode: dto.mode || 'concise',
                    tokenUsage: { input_tokens: 0, output_tokens: 0, total_tokens: 0, estimated_cost: 0 },
                    metadata: { error: error.message },
                    contextQuality: 'error',
                    fromCache: false,
                    hadImage: false,
                    hadFile: false,
                    processingTimeMs: Date.now() - startTime,
                    fastapiResponseTimeMs: 0,
                });
            }
            throw error;
        }
    }
    async getRecentHistory(userId, sessionId, limit = 5) {
        if (!sessionId)
            return [];
        const history = await this.chatHistoryRepo.find({
            where: { user_id: userId, session_id: sessionId },
            order: { created_at: 'DESC' },
            take: limit,
        });
        return history
            .reverse()
            .map(h => ({
            user: h.user_question,
            assistant: h.ai_response,
        }));
    }
    async saveChatHistory(data) {
        const chat = this.chatHistoryRepo.create({
            user_id: data.userId,
            session_id: data.sessionId,
            user_question: data.question,
            question_language: data.metadata.language || 'unknown',
            mode: data.mode,
            ai_response: data.answer,
            context_quality: data.contextQuality,
            from_cache: data.fromCache,
            input_tokens: data.tokenUsage.input_tokens,
            output_tokens: data.tokenUsage.output_tokens,
            total_tokens: data.tokenUsage.total_tokens,
            estimated_cost: data.tokenUsage.estimated_cost,
            had_image: data.hadImage,
            had_file: data.hadFile,
            knowledge_sources_count: data.sources?.items?.filter(s => s.type.includes('Knowledge')).length || 0,
            file_sources_count: data.sources?.items?.filter(s => s.type.includes('File')).length || 0,
            processing_time_ms: data.processingTimeMs,
            fastapi_response_time_ms: data.fastapiResponseTimeMs,
            request_metadata: data.metadata,
        });
        return await this.chatHistoryRepo.save(chat);
    }
    async updateTokenUsage(userId, tokenUsage, isCached, isError) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let usage = await this.tokenUsageRepo.findOne({
            where: { user_id: userId, usage_date: today },
        });
        if (!usage) {
            usage = this.tokenUsageRepo.create({
                user_id: userId,
                usage_date: today,
                total_input_tokens: 0,
                total_output_tokens: 0,
                total_tokens: 0,
                total_requests: 0,
                cached_requests: 0,
                error_requests: 0,
                estimated_daily_cost: 0,
            });
        }
        usage.total_input_tokens = Number(usage.total_input_tokens || 0) + tokenUsage.input_tokens;
        usage.total_output_tokens = Number(usage.total_output_tokens || 0) + tokenUsage.output_tokens;
        usage.total_tokens = Number(usage.total_tokens || 0) + tokenUsage.total_tokens;
        usage.total_requests = Number(usage.total_requests || 0) + 1;
        usage.estimated_daily_cost = Number(usage.estimated_daily_cost || 0) + Number(tokenUsage.estimated_cost);
        if (isCached)
            usage.cached_requests = Number(usage.cached_requests || 0) + 1;
        if (isError)
            usage.error_requests = Number(usage.error_requests || 0) + 1;
        await this.tokenUsageRepo.save(usage);
    }
    generateSessionId(userId) {
        return `sess_${userId}_${Date.now()}`;
    }
    async getUserHistory(userId, sessionId, limit = 50) {
        const query = this.chatHistoryRepo
            .createQueryBuilder('chat')
            .where('chat.user_id = :userId', { userId });
        if (sessionId) {
            query.andWhere('chat.session_id = :sessionId', { sessionId });
        }
        const history = await query
            .orderBy('chat.created_at', 'DESC')
            .take(limit)
            .getMany();
        return history;
    }
    async getUserTokenStats(userId, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const stats = await this.tokenUsageRepo.find({
            where: {
                user_id: userId,
            },
            order: { usage_date: 'DESC' },
            take: days,
        });
        const total = stats.reduce((acc, s) => ({
            total_tokens: acc.total_tokens + s.total_tokens,
            total_requests: acc.total_requests + s.total_requests,
            total_cost: acc.total_cost + parseFloat(s.estimated_daily_cost.toString()),
        }), { total_tokens: 0, total_requests: 0, total_cost: 0 });
        return {
            period_days: days,
            daily_stats: stats,
            summary: total,
        };
    }
    async getUserSessions(userId) {
        const sessions = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select([
            'chat.session_id',
            'MAX(chat.created_at) as last_message_at',
            'COUNT(*) as message_count',
        ])
            .where('chat.user_id = :userId', { userId })
            .groupBy('chat.session_id')
            .orderBy('last_message_at', 'DESC')
            .limit(50)
            .getRawMany();
        const sessionsWithTitles = await Promise.all(sessions.map(async (s) => {
            const firstMsg = await this.chatHistoryRepo.findOne({
                where: { user_id: userId, session_id: s.chat_session_id },
                order: { created_at: 'ASC' },
            });
            return {
                session_id: s.chat_session_id,
                title: firstMsg?.user_question.substring(0, 50) + '...' || 'New conversation',
                message_count: parseInt(s.message_count),
                last_message_at: s.last_message_at,
            };
        }));
        return sessionsWithTitles;
    }
    async getUserSummary(userId) {
        const totalChats = await this.chatHistoryRepo.count({
            where: { user_id: userId },
        });
        const tokenStats = await this.tokenUsageRepo
            .createQueryBuilder('usage')
            .select('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .where('usage.user_id = :userId', { userId })
            .getRawOne();
        const firstDayOfMonth = new Date();
        firstDayOfMonth.setDate(1);
        firstDayOfMonth.setHours(0, 0, 0, 0);
        const monthStats = await this.tokenUsageRepo
            .createQueryBuilder('usage')
            .select('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .where('usage.user_id = :userId', { userId })
            .andWhere('usage.usage_date >= :startDate', { startDate: firstDayOfMonth })
            .getRawOne();
        const languageBreakdown = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select('chat.question_language', 'language')
            .addSelect('COUNT(*)', 'count')
            .where('chat.user_id = :userId', { userId })
            .groupBy('chat.question_language')
            .orderBy('count', 'DESC')
            .getRawMany();
        const modeBreakdown = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select('chat.mode', 'mode')
            .addSelect('COUNT(*)', 'count')
            .where('chat.user_id = :userId', { userId })
            .groupBy('chat.mode')
            .getRawMany();
        return {
            total_conversations: totalChats,
            lifetime: {
                total_tokens: parseInt(tokenStats.total_tokens) || 0,
                total_requests: parseInt(tokenStats.total_requests) || 0,
                total_cost: parseFloat(tokenStats.total_cost) || 0,
            },
            this_month: {
                total_tokens: parseInt(monthStats.total_tokens) || 0,
                total_requests: parseInt(monthStats.total_requests) || 0,
                total_cost: parseFloat(monthStats.total_cost) || 0,
            },
            language_breakdown: languageBreakdown,
            mode_breakdown: modeBreakdown,
        };
    }
    async getSystemStats(filters) {
        const queryBuilder = this.tokenUsageRepo.createQueryBuilder('usage');
        if (filters?.startDate) {
            queryBuilder.where('usage.usage_date >= :startDate', {
                startDate: filters.startDate,
            });
        }
        if (filters?.endDate) {
            queryBuilder.andWhere('usage.usage_date <= :endDate', {
                endDate: filters.endDate,
            });
        }
        const totalStats = await queryBuilder
            .select('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .addSelect('COUNT(DISTINCT usage.user_id)', 'active_users')
            .getRawOne();
        const dailyStats = await queryBuilder
            .select('usage.usage_date', 'date')
            .addSelect('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .addSelect('COUNT(DISTINCT usage.user_id)', 'active_users')
            .groupBy('usage.usage_date')
            .orderBy('usage.usage_date', 'DESC')
            .limit(30)
            .getRawMany();
        const qualityStats = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select('chat.context_quality', 'quality')
            .addSelect('COUNT(*)', 'count')
            .groupBy('chat.context_quality')
            .getRawMany();
        const languageStats = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select('chat.question_language', 'language')
            .addSelect('COUNT(*)', 'count')
            .groupBy('chat.question_language')
            .orderBy('count', 'DESC')
            .getRawMany();
        return {
            summary: {
                total_tokens: parseInt(totalStats.total_tokens) || 0,
                total_requests: parseInt(totalStats.total_requests) || 0,
                total_cost: parseFloat(totalStats.total_cost) || 0,
                active_users: parseInt(totalStats.active_users) || 0,
            },
            daily_stats: dailyStats,
            quality_breakdown: qualityStats,
            language_breakdown: languageStats,
        };
    }
    async getTopUsers(limit = 10, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const topUsers = await this.tokenUsageRepo
            .createQueryBuilder('usage')
            .leftJoinAndSelect('usage.user', 'user')
            .select('usage.user_id', 'user_id')
            .addSelect('user.username', 'username')
            .addSelect('user.email', 'email')
            .addSelect('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .where('usage.usage_date >= :startDate', { startDate })
            .groupBy('usage.user_id')
            .addGroupBy('user.username')
            .addGroupBy('user.email')
            .orderBy('total_tokens', 'DESC')
            .limit(limit)
            .getRawMany();
        return topUsers.map(u => ({
            user_id: u.user_id,
            username: u.username,
            email: u.email,
            total_tokens: parseInt(u.total_tokens),
            total_requests: parseInt(u.total_requests),
            total_cost: parseFloat(u.total_cost),
        }));
    }
    async getAllHistory(options) {
        const { page, limit, userId } = options;
        const skip = (page - 1) * limit;
        const queryBuilder = this.chatHistoryRepo
            .createQueryBuilder('chat')
            .leftJoinAndSelect('chat.user', 'user');
        if (userId) {
            queryBuilder.where('chat.user_id = :userId', { userId });
        }
        const [history, total] = await queryBuilder
            .orderBy('chat.created_at', 'DESC')
            .skip(skip)
            .take(limit)
            .getManyAndCount();
        return {
            history,
            pagination: {
                page,
                limit,
                total,
                total_pages: Math.ceil(total / limit),
            },
        };
    }
    async getUsersDetailedStats(options) {
        const { days, page, limit, sortBy, order } = options;
        const skip = (page - 1) * limit;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);
        const queryBuilder = this.tokenUsageRepo
            .createQueryBuilder('usage')
            .leftJoinAndSelect('usage.user', 'user')
            .select('usage.user_id', 'user_id')
            .addSelect('user.username', 'username')
            .addSelect('user.email', 'email')
            .addSelect('SUM(usage.total_input_tokens)', 'input_tokens')
            .addSelect('SUM(usage.total_output_tokens)', 'output_tokens')
            .addSelect('SUM(usage.total_tokens)', 'total_tokens')
            .addSelect('SUM(usage.total_requests)', 'total_requests')
            .addSelect('SUM(usage.cached_requests)', 'cached_requests')
            .addSelect('SUM(usage.error_requests)', 'error_requests')
            .addSelect('SUM(usage.estimated_daily_cost)', 'total_cost')
            .addSelect('MAX(usage.updated_at)', 'last_activity')
            .addSelect('MIN(usage.created_at)', 'first_activity')
            .where('usage.usage_date >= :startDate', { startDate })
            .groupBy('usage.user_id')
            .addGroupBy('user.username')
            .addGroupBy('user.email');
        const sortColumn = {
            'total_tokens': 'total_tokens',
            'total_requests': 'total_requests',
            'total_cost': 'total_cost',
            'input_tokens': 'input_tokens',
            'output_tokens': 'output_tokens',
            'cached_requests': 'cached_requests',
            'error_requests': 'error_requests',
        }[sortBy] || 'total_tokens';
        queryBuilder.orderBy(sortColumn, order);
        const allUsers = await queryBuilder.getRawMany();
        const total = allUsers.length;
        const users = allUsers.slice(skip, skip + limit);
        const userIds = users.map(u => u.user_id);
        const chatHistoryStats = await this.chatHistoryRepo
            .createQueryBuilder('chat')
            .select('chat.user_id', 'user_id')
            .addSelect('COUNT(DISTINCT chat.session_id)', 'total_sessions')
            .addSelect('SUM(CASE WHEN chat.mode = \'concise\' THEN 1 ELSE 0 END)', 'concise_count')
            .addSelect('SUM(CASE WHEN chat.mode = \'deep\' THEN 1 ELSE 0 END)', 'deep_count')
            .addSelect('SUM(CASE WHEN chat.had_image THEN 1 ELSE 0 END)', 'image_requests')
            .addSelect('SUM(CASE WHEN chat.had_file THEN 1 ELSE 0 END)', 'file_requests')
            .addSelect('AVG(chat.processing_time_ms)', 'avg_processing_time')
            .addSelect('MAX(chat.created_at)', 'last_chat_time')
            .where('chat.user_id IN (:...userIds)', { userIds })
            .andWhere('chat.created_at >= :startDate', { startDate })
            .groupBy('chat.user_id')
            .getRawMany();
        const chatStatsMap = new Map(chatHistoryStats.map(stat => [
            stat.user_id,
            {
                total_sessions: parseInt(stat.total_sessions) || 0,
                concise_count: parseInt(stat.concise_count) || 0,
                deep_count: parseInt(stat.deep_count) || 0,
                image_requests: parseInt(stat.image_requests) || 0,
                file_requests: parseInt(stat.file_requests) || 0,
                avg_processing_time: parseFloat(stat.avg_processing_time) || 0,
                last_chat_time: stat.last_chat_time,
            }
        ]));
        const formattedUsers = users.map((u, index) => {
            const chatStats = chatStatsMap.get(u.user_id) || {
                total_sessions: 0,
                concise_count: 0,
                deep_count: 0,
                image_requests: 0,
                file_requests: 0,
                avg_processing_time: 0,
                last_chat_time: null,
            };
            const totalRequests = parseInt(u.total_requests) || 0;
            const cachedRequests = parseInt(u.cached_requests) || 0;
            const errorRequests = parseInt(u.error_requests) || 0;
            return {
                rank: skip + index + 1,
                user_id: u.user_id,
                username: u.username,
                email: u.email,
                input_tokens: parseInt(u.input_tokens) || 0,
                output_tokens: parseInt(u.output_tokens) || 0,
                total_tokens: parseInt(u.total_tokens) || 0,
                total_requests: totalRequests,
                cached_requests: cachedRequests,
                error_requests: errorRequests,
                success_requests: totalRequests - errorRequests,
                cache_rate: totalRequests > 0 ? ((cachedRequests / totalRequests) * 100).toFixed(1) : '0.0',
                error_rate: totalRequests > 0 ? ((errorRequests / totalRequests) * 100).toFixed(1) : '0.0',
                success_rate: totalRequests > 0 ? (((totalRequests - errorRequests) / totalRequests) * 100).toFixed(1) : '0.0',
                total_cost: parseFloat(parseFloat(u.total_cost).toFixed(6)) || 0,
                avg_cost_per_request: totalRequests > 0 ? (parseFloat(u.total_cost) / totalRequests).toFixed(6) : '0.000000',
                total_sessions: chatStats.total_sessions,
                concise_mode_count: chatStats.concise_count,
                deep_mode_count: chatStats.deep_count,
                image_requests: chatStats.image_requests,
                file_requests: chatStats.file_requests,
                avg_processing_time_ms: Math.round(chatStats.avg_processing_time),
                first_activity: u.first_activity,
                last_activity: u.last_activity,
                last_chat_time: chatStats.last_chat_time,
            };
        });
        const summary = allUsers.reduce((acc, u) => ({
            total_users: acc.total_users + 1,
            total_input_tokens: acc.total_input_tokens + (parseInt(u.input_tokens) || 0),
            total_output_tokens: acc.total_output_tokens + (parseInt(u.output_tokens) || 0),
            total_tokens: acc.total_tokens + (parseInt(u.total_tokens) || 0),
            total_requests: acc.total_requests + (parseInt(u.total_requests) || 0),
            total_cached: acc.total_cached + (parseInt(u.cached_requests) || 0),
            total_errors: acc.total_errors + (parseInt(u.error_requests) || 0),
            total_cost: acc.total_cost + (parseFloat(u.total_cost) || 0),
        }), {
            total_users: 0,
            total_input_tokens: 0,
            total_output_tokens: 0,
            total_tokens: 0,
            total_requests: 0,
            total_cached: 0,
            total_errors: 0,
            total_cost: 0,
        });
        const summaryWithRates = {
            ...summary,
            total_cost: parseFloat(summary.total_cost.toFixed(6)),
            avg_tokens_per_request: summary.total_requests > 0
                ? Math.round(summary.total_tokens / summary.total_requests)
                : 0,
            avg_cost_per_request: summary.total_requests > 0
                ? (summary.total_cost / summary.total_requests).toFixed(6)
                : '0.000000',
            cache_rate: summary.total_requests > 0
                ? ((summary.total_cached / summary.total_requests) * 100).toFixed(1)
                : '0.0',
            error_rate: summary.total_requests > 0
                ? ((summary.total_errors / summary.total_requests) * 100).toFixed(1)
                : '0.0',
        };
        return {
            users: formattedUsers,
            summary: summaryWithRates,
            pagination: {
                page,
                limit,
                total,
                total_pages: Math.ceil(total / limit),
            },
            period: {
                days,
                start_date: startDate.toISOString(),
                end_date: new Date().toISOString(),
            },
        };
    }
};
exports.AiChatService = AiChatService;
exports.AiChatService = AiChatService = AiChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_chat_history_entity_1.AiChatHistory)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_token_usage_entity_1.AiTokenUsage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AiChatService);
//# sourceMappingURL=ai-chat.service.js.map