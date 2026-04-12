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
var FreePracticeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FreePracticeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const premium_exercise_entity_1 = require("../entities/premium/premium-exercise.entity");
const premium_test_case_entity_1 = require("../entities/premium/premium-test-case.entity");
const premium_code_submission_entity_1 = require("../entities/premium/premium-code-submission.entity");
const premium_user_exercise_status_entity_1 = require("../entities/premium/premium-user-exercise-status.entity");
const premium_user_xp_log_entity_1 = require("../entities/premium/premium-user-xp-log.entity");
const premium_user_course_progress_entity_1 = require("../entities/premium/premium-user-course-progress.entity");
const gemini_feedback_service_1 = require("./gemini-feedback.service");
const JUDGE_BASE_URL = process.env.JUDGE_URL || 'http://localhost:3002';
const GEMINI_FEEDBACK_THRESHOLD = 50;
let FreePracticeService = FreePracticeService_1 = class FreePracticeService {
    constructor(exerciseRepo, testCaseRepo, submissionRepo, statusRepo, xpLogRepo, progressRepo, premiumDS, http, geminiFeedback) {
        this.exerciseRepo = exerciseRepo;
        this.testCaseRepo = testCaseRepo;
        this.submissionRepo = submissionRepo;
        this.statusRepo = statusRepo;
        this.xpLogRepo = xpLogRepo;
        this.progressRepo = progressRepo;
        this.premiumDS = premiumDS;
        this.http = http;
        this.geminiFeedback = geminiFeedback;
        this.logger = new common_1.Logger(FreePracticeService_1.name);
    }
    async listExercises(userId, dto) {
        const { difficulty, topic_tag, exercise_type, keyword, page = 1, limit = 20, sort_by = 'display_order', sort_dir = 'ASC', status: statusFilter, course_id, } = dto;
        const qb = this.exerciseRepo.createQueryBuilder('ex')
            .where('ex.is_active = 1')
            .andWhere('ex.exercise_type IN (:...types)', {
            types: exercise_type ? [exercise_type] : ['free_practice', 'challenge'],
        });
        if (difficulty)
            qb.andWhere('ex.difficulty = :difficulty', { difficulty });
        if (topic_tag)
            qb.andWhere('ex.topic_tag = :topic_tag', { topic_tag });
        if (keyword)
            qb.andWhere('ex.title LIKE :kw', { kw: `%${keyword}%` });
        if (course_id)
            qb.andWhere('ex.course_id = :course_id', { course_id });
        if (sort_by === 'difficulty') {
            qb.orderBy(`FIELD(ex.difficulty, 'easy', 'medium', 'hard')`, sort_dir);
        }
        else {
            qb.orderBy(`ex.${sort_by}`, sort_dir);
        }
        const [exercises, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        const statusMap = await this.getStatusMap(userId, exercises.map(e => e.exercise_id));
        const items = exercises.map(ex => ({
            exercise_id: ex.exercise_id,
            title: ex.title,
            slug: ex.slug,
            difficulty: ex.difficulty,
            topic_tag: ex.topic_tag,
            exercise_type: ex.exercise_type,
            xp_reward: ex.xp_reward,
            time_limit_sec: ex.time_limit_sec,
            language_code: ex.language_code,
            user_status: statusMap.get(ex.exercise_id)?.status ?? 'not_started',
            best_score: statusMap.get(ex.exercise_id)?.best_score ?? null,
            attempt_count: statusMap.get(ex.exercise_id)?.attempt_count ?? 0,
        }));
        const filtered = statusFilter
            ? items.filter(i => i.user_status === statusFilter)
            : items;
        const [topicCounts, difficultyCounts] = await Promise.all([
            this.getTopicCounts(),
            this.getDifficultyCounts(),
        ]);
        return {
            items: filtered,
            meta: { total, page, limit, total_pages: Math.ceil(total / limit) },
            filters: { topics: topicCounts, difficulties: difficultyCounts },
        };
    }
    async getExerciseDetail(exerciseId, userId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId, is_active: 1 },
        });
        if (!exercise)
            throw new common_1.NotFoundException(`Exercise #${exerciseId} not found`);
        const [sampleCases, hints, userStatus, lastSub] = await Promise.all([
            this.testCaseRepo.find({
                where: { exercise_id: exerciseId, is_sample: 1 },
                order: { display_order: 'ASC' },
            }),
            this.premiumDS.query(`SELECT hint_id, hint_text, hint_cost, display_order
         FROM exercise_hints WHERE exercise_id = ? ORDER BY display_order`, [exerciseId]),
            this.statusRepo.findOne({ where: { user_id: userId, exercise_id: exerciseId } }),
            this.submissionRepo.findOne({
                where: { user_id: userId, exercise_id: exerciseId },
                order: { submitted_at: 'DESC' },
            }),
        ]);
        return {
            ...this.serializeExercise(exercise),
            sample_test_cases: sampleCases.map(tc => ({
                test_case_id: tc.test_case_id,
                input: tc.input,
                expected_output: tc.expected_output,
            })),
            hints,
            user_status: userStatus?.status ?? 'not_started',
            best_score: userStatus?.best_score ?? null,
            attempt_count: userStatus?.attempt_count ?? 0,
            last_code: lastSub?.submitted_code ?? null,
            last_language: lastSub?.language ?? exercise.language_code,
        };
    }
    async runCode(userId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: dto.exercise_id, is_active: 1 },
        });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise not found');
        await this.upsertStatus(userId, dto.exercise_id, 'in_progress');
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${JUDGE_BASE_URL}/api/compile`, {
                code: dto.code,
                language: dto.language,
                input: dto.input ?? '',
            }));
            return {
                success: data.success,
                output: data.output ?? null,
                error: data.error ?? null,
                ai_explanation: data.ai_explanation ?? null,
                stage: data.stage ?? null,
            };
        }
        catch (err) {
            this.logger.error('Judge /compile error', err.message);
            throw new common_1.BadRequestException('Code execution failed: ' + err.message);
        }
    }
    async submitExercise(userId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: dto.exercise_id, is_active: 1 },
        });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise not found');
        let judgeResult;
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${JUDGE_BASE_URL}/api/submit`, {
                exercise_id: dto.exercise_id,
                submitted_code: dto.submitted_code,
                language: dto.language,
                user_id: userId,
            }));
            judgeResult = data;
        }
        catch (err) {
            this.logger.error('Judge /submit error', err.message);
            throw new common_1.BadRequestException('Submission failed: ' + err.message);
        }
        const passPercentage = judgeResult.pass_percentage ?? 0;
        const verdict = judgeResult.verdict ?? 'wrong_answer';
        const isAccepted = passPercentage >= 70;
        const geminiFeedbackPromise = passPercentage >= GEMINI_FEEDBACK_THRESHOLD
            ? this.geminiFeedback.getFeedback({
                title: exercise.title,
                description: exercise.description,
                submitted_code: dto.submitted_code,
                language: dto.language,
                verdict,
                pass_percentage: passPercentage,
            })
            : Promise.resolve(null);
        const submission = this.submissionRepo.create({
            user_id: userId,
            exercise_id: dto.exercise_id,
            submitted_code: dto.submitted_code,
            language: dto.language,
            submission_type: 'submit',
            status: verdict,
            score: passPercentage,
            execution_time_ms: judgeResult.execution_time_ms ?? null,
            test_cases_passed: judgeResult.passedTests ?? 0,
            total_test_cases: judgeResult.totalTests ?? 0,
            test_results: judgeResult.testResults ?? null,
            ai_feedback: judgeResult.ai_feedback
                ? JSON.stringify(judgeResult.ai_feedback)
                : null,
        });
        const saved = await this.submissionRepo.save(submission);
        const newStatus = isAccepted ? 'completed' : 'in_progress';
        const existing = await this.statusRepo.findOne({
            where: { user_id: userId, exercise_id: dto.exercise_id },
        });
        const isFirstAc = isAccepted && !existing?.completed_at;
        if (existing) {
            existing.status = newStatus;
            existing.attempt_count = (existing.attempt_count ?? 0) + 1;
            existing.last_submitted_at = new Date();
            if (passPercentage > (existing.best_score ?? 0)) {
                existing.best_score = passPercentage;
            }
            if (isFirstAc)
                existing.completed_at = new Date();
            await this.statusRepo.save(existing);
        }
        else {
            await this.statusRepo.save(this.statusRepo.create({
                user_id: userId,
                exercise_id: dto.exercise_id,
                status: newStatus,
                best_score: passPercentage,
                attempt_count: 1,
                last_submitted_at: new Date(),
                completed_at: isAccepted ? new Date() : null,
            }));
        }
        let xp_earned = 0;
        if (isFirstAc) {
            xp_earned = exercise.xp_reward;
            await this.xpLogRepo.save(this.xpLogRepo.create({
                user_id: userId,
                xp_amount: xp_earned,
                source: 'exercise',
                ref_id: saved.submission_id,
            }));
            await this.incrementExercisesCompleted(userId, exercise.course_id, xp_earned);
        }
        const ai_code_review = await geminiFeedbackPromise;
        return {
            submission_id: saved.submission_id,
            verdict,
            success: isAccepted,
            pass_percentage: passPercentage,
            passed_tests: judgeResult.passedTests ?? 0,
            total_tests: judgeResult.totalTests ?? 0,
            performance_grade: judgeResult.performance_grade ?? null,
            execution_time_ms: judgeResult.execution_time_ms ?? null,
            message: judgeResult.message ?? '',
            test_results: judgeResult.testResults ?? [],
            detailed_logs: judgeResult.detailedLogs ?? [],
            first_failure: judgeResult.first_failure ?? null,
            ai_feedback: judgeResult.ai_feedback ?? null,
            ai_code_review,
            xp_earned,
        };
    }
    async getUserProgress(userId, courseId) {
        const base = this.statusRepo.createQueryBuilder('ues')
            .innerJoin(premium_exercise_entity_1.PremiumExercise, 'ex', 'ex.exercise_id = ues.exercise_id')
            .where('ues.user_id = :userId', { userId })
            .andWhere("ex.exercise_type IN ('free_practice','challenge')")
            .andWhere('ex.is_active = 1');
        if (courseId)
            base.andWhere('ex.course_id = :courseId', { courseId });
        const totalByTopicQuery = this.exerciseRepo.createQueryBuilder('ex')
            .select(['ex.topic_tag AS topic_tag', 'COUNT(*) AS total'])
            .where('ex.is_active = 1')
            .andWhere("ex.exercise_type IN ('free_practice','challenge')")
            .andWhere('ex.topic_tag IS NOT NULL');
        if (courseId)
            totalByTopicQuery.andWhere('ex.course_id = :courseId', { courseId });
        const [statusCounts, topicBreakdown, totalByTopic, recent] = await Promise.all([
            base.clone()
                .select(['ues.status AS status', 'COUNT(*) AS count'])
                .groupBy('ues.status')
                .getRawMany(),
            base.clone()
                .andWhere('ex.topic_tag IS NOT NULL')
                .select(['ex.topic_tag AS topic_tag', 'ues.status AS status', 'COUNT(*) AS count'])
                .groupBy('ex.topic_tag, ues.status')
                .getRawMany(),
            totalByTopicQuery.groupBy('ex.topic_tag').getRawMany(),
            this.submissionRepo.find({
                where: { user_id: userId, submission_type: 'submit' },
                order: { submitted_at: 'DESC' },
                take: 5,
                select: ['submission_id', 'exercise_id', 'status', 'score', 'submitted_at', 'language'],
            }),
        ]);
        return {
            summary: this.buildSummary(statusCounts),
            topic_breakdown: this.buildTopicBreakdown(topicBreakdown, totalByTopic),
            recent_submissions: recent,
        };
    }
    async getSubmissionHistory(userId, exerciseId) {
        const subs = await this.submissionRepo.find({
            where: { user_id: userId, exercise_id: exerciseId, submission_type: 'submit' },
            order: { submitted_at: 'DESC' },
            take: 10,
        });
        return subs.map(s => ({
            submission_id: s.submission_id,
            status: s.status,
            score: s.score,
            test_cases_passed: s.test_cases_passed,
            total_test_cases: s.total_test_cases,
            execution_time_ms: s.execution_time_ms,
            language: s.language,
            ai_feedback: s.ai_feedback ? this.parseAiFeedback(s.ai_feedback) : null,
            submitted_at: s.submitted_at,
        }));
    }
    async getStatusMap(userId, exerciseIds) {
        if (!userId || exerciseIds.length === 0)
            return new Map();
        const statuses = await this.statusRepo.find({
            where: { user_id: userId, exercise_id: (0, typeorm_2.In)(exerciseIds) },
        });
        return new Map(statuses.map(s => [s.exercise_id, s]));
    }
    async upsertStatus(userId, exerciseId, newStatus) {
        const existing = await this.statusRepo.findOne({
            where: { user_id: userId, exercise_id: exerciseId },
        });
        if (!existing) {
            await this.statusRepo.save(this.statusRepo.create({ user_id: userId, exercise_id: exerciseId, status: newStatus }));
        }
        else if (existing.status === 'not_started') {
            existing.status = newStatus;
            await this.statusRepo.save(existing);
        }
    }
    getTopicCounts() {
        return this.exerciseRepo.createQueryBuilder('ex')
            .select(['ex.topic_tag AS topic_tag', 'COUNT(*) AS total'])
            .where('ex.is_active = 1')
            .andWhere("ex.exercise_type IN ('free_practice','challenge')")
            .andWhere('ex.topic_tag IS NOT NULL')
            .groupBy('ex.topic_tag')
            .getRawMany();
    }
    getDifficultyCounts() {
        return this.exerciseRepo.createQueryBuilder('ex')
            .select(['ex.difficulty AS difficulty', 'COUNT(*) AS total'])
            .where('ex.is_active = 1')
            .andWhere("ex.exercise_type IN ('free_practice','challenge')")
            .groupBy('ex.difficulty')
            .getRawMany();
    }
    async incrementExercisesCompleted(userId, courseId, xp) {
        try {
            await this.progressRepo.createQueryBuilder()
                .update(premium_user_course_progress_entity_1.PremiumUserCourseProgress)
                .set({
                exercises_completed: () => 'exercises_completed + 1',
                total_xp_earned: () => `total_xp_earned + ${xp}`,
            })
                .where('user_id = :userId AND course_id = :courseId', { userId, courseId })
                .execute();
        }
        catch (e) {
            this.logger.warn('Failed to update course progress:', e.message);
        }
    }
    serializeExercise(ex) {
        return {
            exercise_id: ex.exercise_id,
            title: ex.title,
            slug: ex.slug,
            description: ex.description,
            input_format: ex.input_format,
            output_format: ex.output_format,
            constraints: ex.constraints,
            sample_input: ex.sample_input,
            sample_output: ex.sample_output,
            explanation: ex.explanation,
            difficulty: ex.difficulty,
            exercise_type: ex.exercise_type,
            language_code: ex.language_code,
            initial_code: ex.initial_code,
            time_limit_sec: ex.time_limit_sec,
            memory_limit_mb: ex.memory_limit_mb,
            xp_reward: ex.xp_reward,
            topic_tag: ex.topic_tag,
        };
    }
    buildSummary(rows) {
        const map = { not_started: 0, in_progress: 0, completed: 0 };
        for (const row of rows)
            map[row.status] = Number(row.count);
        const total = Object.values(map).reduce((a, b) => a + b, 0);
        return {
            ...map,
            total,
            completion_pct: total > 0 ? Math.round((map.completed / total) * 100) : 0,
        };
    }
    buildTopicBreakdown(rows, totalByTopic) {
        const realTotalMap = {};
        for (const r of totalByTopic)
            realTotalMap[r.topic_tag] = Number(r.total);
        const map = {};
        for (const row of rows) {
            if (!map[row.topic_tag])
                map[row.topic_tag] = { not_started: 0, in_progress: 0, completed: 0 };
            map[row.topic_tag][row.status] = Number(row.count);
        }
        for (const topic of Object.keys(realTotalMap)) {
            if (!map[topic])
                map[topic] = { not_started: 0, in_progress: 0, completed: 0 };
        }
        return Object.entries(map).map(([topic, counts]) => ({
            topic_tag: topic,
            ...counts,
            total: realTotalMap[topic] ??
                (counts.not_started ?? 0) + (counts.in_progress ?? 0) + (counts.completed ?? 0),
        }));
    }
    parseAiFeedback(raw) {
        try {
            return JSON.parse(raw);
        }
        catch {
            return raw;
        }
    }
};
exports.FreePracticeService = FreePracticeService;
exports.FreePracticeService = FreePracticeService = FreePracticeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(premium_exercise_entity_1.PremiumExercise, 'premium')),
    __param(1, (0, typeorm_1.InjectRepository)(premium_test_case_entity_1.PremiumTestCase, 'premium')),
    __param(2, (0, typeorm_1.InjectRepository)(premium_code_submission_entity_1.PremiumCodeSubmission, 'premium')),
    __param(3, (0, typeorm_1.InjectRepository)(premium_user_exercise_status_entity_1.PremiumUserExerciseStatus, 'premium')),
    __param(4, (0, typeorm_1.InjectRepository)(premium_user_xp_log_entity_1.PremiumUserXpLog, 'premium')),
    __param(5, (0, typeorm_1.InjectRepository)(premium_user_course_progress_entity_1.PremiumUserCourseProgress, 'premium')),
    __param(6, (0, typeorm_1.InjectDataSource)('premium')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        axios_1.HttpService,
        gemini_feedback_service_1.GeminiFeedbackService])
], FreePracticeService);
//# sourceMappingURL=free-practice.service.js.map