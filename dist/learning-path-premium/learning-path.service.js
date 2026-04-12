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
var LearningPathService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningPathService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_roadmap_entity_1 = require("../onboarding/entities/user-roadmap.entity");
const course_section_entity_1 = require("../course_premium/entities/course-section.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
const roadmap_update_log_entity_1 = require("../placement/entities/roadmap-update-log.entity");
const assessment_result_entity_1 = require("../placement/entities/assessment-result.entity");
const learning_path_dto_1 = require("./dto/learning-path.dto");
const THRESHOLD = {
    STRONG: 80,
    NEEDS_REVIEW: 65,
    NORMAL: 50,
};
const DECAY_DAYS = 14;
let LearningPathService = LearningPathService_1 = class LearningPathService {
    constructor(roadmapRepo, sectionRepo, courseRepo, updateLogRepo, assessResultRepo, ds) {
        this.roadmapRepo = roadmapRepo;
        this.sectionRepo = sectionRepo;
        this.courseRepo = courseRepo;
        this.updateLogRepo = updateLogRepo;
        this.assessResultRepo = assessResultRepo;
        this.ds = ds;
        this.logger = new common_1.Logger(LearningPathService_1.name);
    }
    async getLearningPath(courseId, userId) {
        const course = await this.courseRepo.findOne({ where: { course_id: courseId, is_active: 1 } });
        if (!course)
            throw new common_1.NotFoundException('Khóa học không tồn tại');
        const roadmaps = await this.roadmapRepo.find({
            where: { user_id: userId, course_id: courseId },
            relations: ['section'],
            order: { priority_order: 'ASC' },
        });
        if (!roadmaps.length)
            throw new common_1.NotFoundException('Chưa có lộ trình. Vui lòng hoàn thành onboarding quiz.');
        const progressData = await this._fetchProgressData(userId, courseId);
        const sections = roadmaps.map(r => this._buildSectionView(r, progressData));
        const summary = this._buildSummary(sections, course);
        const next = this._pickNext(roadmaps, progressData);
        const recommendations = await this.ds.query(`SELECT rec_id, rec_type, target_type, target_id, reason, priority
       FROM learning_recommendations
       WHERE user_id=? AND course_id=? AND is_dismissed=0 AND is_acted_on=0
         AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY priority DESC LIMIT 5`, [userId, courseId]);
        return {
            course_id: courseId,
            user_id: userId,
            course_name: course.course_name,
            language_code: course.language_code,
            summary,
            next_recommended: next,
            sections,
            recommendations,
            legend: {
                strong: { color: 'green', label: '✅ Đã thành thạo', desc: 'Có thể bỏ qua hoặc ôn nhanh' },
                focus: { color: 'blue', label: '🎯 Ưu tiên', desc: 'Bạn chọn tập trung topic này' },
                needs_review: { color: 'orange', label: '🔶 Nên xem lại', desc: 'Kết quả test chưa tốt' },
                normal: { color: 'gray', label: '📖 Cần học', desc: 'Chưa học hoặc đang học' },
                weak: { color: 'red', label: '🔴 Cần học lại', desc: 'Kết quả test yếu, cần ôn ngay' },
                skip: { color: 'gray', label: '⬜ Có thể bỏ qua', desc: 'Không nằm trong focus của bạn' },
            },
        };
    }
    async updateRoadmap(courseId, dto) {
        switch (dto.trigger) {
            case learning_path_dto_1.RoadmapUpdateTrigger.EXERCISE_SUBMIT:
                return this._handleExerciseSubmit(courseId, dto);
            case learning_path_dto_1.RoadmapUpdateTrigger.SECTION_COMPLETE:
                return this._handleSectionComplete(courseId, dto);
            case learning_path_dto_1.RoadmapUpdateTrigger.ASSESSMENT:
                return this._handleAssessmentUpdate(courseId, dto);
            case learning_path_dto_1.RoadmapUpdateTrigger.WEEKLY_REFRESH:
                return this._handleWeeklyRefresh(courseId, dto);
            default:
                return { trigger: dto.trigger, updated: false, changes: [], message: 'Unknown trigger' };
        }
    }
    async getNext(courseId, userId, currentSectionId, currentLessonId) {
        const roadmaps = await this.roadmapRepo.find({
            where: { user_id: userId, course_id: courseId },
            relations: ['section'],
            order: { priority_order: 'ASC' },
        });
        if (!roadmaps.length)
            throw new common_1.NotFoundException('Chưa có lộ trình');
        const progressData = await this._fetchProgressData(userId, courseId);
        const next = this._pickNext(roadmaps, progressData, currentSectionId);
        return { user_id: userId, course_id: courseId, next_recommended: next };
    }
    async getUpdateHistory(courseId, userId) {
        const logs = await this.updateLogRepo.find({
            where: { user_id: userId },
            relations: ['section'],
            order: { created_at: 'DESC' },
            take: 50,
        });
        const sectionIds = await this.ds.query(`SELECT section_id FROM course_sections WHERE course_id = ?`, [courseId]);
        const validIds = new Set(sectionIds.map(s => s.section_id));
        return {
            user_id: userId,
            course_id: courseId,
            history: logs
                .filter(l => validIds.has(l.section_id))
                .map(l => ({
                log_id: l.log_id,
                section_name: l.section?.section_name,
                old_status: l.old_status,
                new_status: l.new_status,
                trigger_type: l.trigger_type,
                score_at_change: l.score_at_change,
                reason_note: l.reason_note,
                created_at: l.created_at,
                badge_change: { from: this._badge(l.old_status), to: this._badge(l.new_status) },
            })),
        };
    }
    async _handleExerciseSubmit(courseId, dto) {
        if (!dto.topic_tag || dto.exercise_score === undefined) {
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Thiếu topic_tag hoặc exercise_score' };
        }
        const section = await this.ds.query(`SELECT section_id FROM course_sections WHERE course_id=? AND topic_tag=? AND is_active=1 LIMIT 1`, [courseId, dto.topic_tag]);
        if (!section.length)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Section không tìm thấy' };
        const roadmap = await this.roadmapRepo.findOne({
            where: { user_id: dto.user_id, section_id: section[0].section_id },
        });
        if (!roadmap || roadmap.is_locked)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Roadmap bị lock' };
        const history = roadmap.score_history ?? [];
        history.push({
            date: new Date().toISOString().slice(0, 10),
            score: dto.exercise_score,
            source: 'exercise',
            ex_id: dto.exercise_id,
        });
        const recentExScores = history.filter(h => h.source === 'exercise').slice(-3).map(h => h.score);
        const isAtRisk = recentExScores.length === 3 && recentExScores.every(s => s < 50);
        const changes = [];
        await this.ds.transaction(async (em) => {
            const updatePayload = {
                last_score: dto.exercise_score,
                score_history: history,
                attempt_count: (roadmap.attempt_count ?? 0) + 1,
            };
            if (isAtRisk && !['weak', 'needs_review'].includes(roadmap.current_status)) {
                const oldStatus = roadmap.current_status;
                updatePayload.current_status = 'needs_review';
                updatePayload.last_updated_reason = 'assessment';
                await em.insert(roadmap_update_log_entity_1.RoadmapUpdateLog, {
                    user_id: dto.user_id,
                    section_id: roadmap.section_id,
                    old_status: oldStatus,
                    new_status: 'needs_review',
                    trigger_type: 'assessment',
                    trigger_ref_id: dto.exercise_id ?? null,
                    score_at_change: dto.exercise_score,
                    reason_note: '3 exercise liên tiếp < 50 điểm → at_risk',
                });
                changes.push({ section_id: roadmap.section_id, old_status: oldStatus, new_status: 'needs_review', reason: 'at_risk' });
            }
            await em.update(user_roadmap_entity_1.UserRoadmap, roadmap.roadmap_id, updatePayload);
        });
        if (isAtRisk) {
            setImmediate(() => {
                this._generateRecommendations(dto.user_id, courseId, roadmap.section_id, 'needs_review', 40)
                    .catch(err => this.logger.warn(`[recs] at_risk gen failed: ${err.message}`));
            });
        }
        return {
            trigger: dto.trigger,
            updated: changes.length > 0,
            changes,
            message: isAtRisk
                ? `⚠️ At-risk: topic ${dto.topic_tag} → needs_review`
                : `✅ Score logged: ${dto.topic_tag} (${dto.exercise_score}/100)`,
        };
    }
    async _handleSectionComplete(courseId, dto) {
        if (!dto.section_id)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Thiếu section_id' };
        const roadmap = await this.roadmapRepo.findOne({
            where: { user_id: dto.user_id, section_id: dto.section_id },
            relations: ['section'],
        });
        if (!roadmap || roadmap.is_locked)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Roadmap bị lock' };
        const masteryScore = await this._calcMasteryScore(dto.user_id, dto.section_id, dto.section_score);
        const oldStatus = roadmap.current_status;
        const newStatus = this._scoreToStatus(masteryScore);
        const history = roadmap.score_history ?? [];
        history.push({
            date: new Date().toISOString().slice(0, 10),
            score: masteryScore,
            source: 'section_complete',
            attempts: await this._getAttemptCount(dto.user_id, dto.section_id),
        });
        await this.ds.transaction(async (em) => {
            await em.update(user_roadmap_entity_1.UserRoadmap, roadmap.roadmap_id, {
                current_status: newStatus,
                last_score: masteryScore,
                mastery_score: masteryScore,
                score_history: history,
                last_updated_reason: 'assessment',
            });
            await em.insert(roadmap_update_log_entity_1.RoadmapUpdateLog, {
                user_id: dto.user_id,
                section_id: dto.section_id,
                old_status: oldStatus,
                new_status: newStatus,
                trigger_type: 'assessment',
                score_at_change: masteryScore,
                reason_note: `Section complete: mastery ${masteryScore}/100 (${oldStatus}→${newStatus})`,
            });
        });
        this.logger.log(`[section_complete] user=${dto.user_id} section=${dto.section_id} mastery=${masteryScore} ${oldStatus}→${newStatus}`);
        setImmediate(() => {
            this._generateRecommendations(dto.user_id, courseId, dto.section_id, newStatus, masteryScore)
                .catch(err => this.logger.warn(`[recs] gen failed: ${err.message}`));
        });
        const sectionName = roadmap.section?.section_name ?? `Section ${dto.section_id}`;
        return {
            trigger: dto.trigger,
            updated: true,
            changes: [{ section_id: dto.section_id, old_status: oldStatus, new_status: newStatus, mastery_score: masteryScore }],
            message: `${sectionName}: ${oldStatus} → ${newStatus} (mastery: ${masteryScore}/100)`,
            wow: {
                section_name: sectionName,
                mastery_score: masteryScore,
                new_status: newStatus,
                badge: this._badge(newStatus),
                status_changed: newStatus !== oldStatus,
            },
        };
    }
    async _handleAssessmentUpdate(courseId, dto) {
        if (!dto.assessment_result_id)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Thiếu assessment_result_id' };
        const result = await this.assessResultRepo.findOne({
            where: { result_id: dto.assessment_result_id, user_id: dto.user_id },
        });
        if (!result)
            return { trigger: dto.trigger, updated: false, changes: [], message: 'Assessment result không tồn tại' };
        const updates = result.roadmap_updates ?? [];
        return { trigger: dto.trigger, updated: updates.length > 0, changes: updates, message: `Assessment rebuild: ${updates.length} sections updated` };
    }
    async _handleWeeklyRefresh(courseId, dto) {
        const roadmaps = await this.roadmapRepo.find({ where: { user_id: dto.user_id, course_id: courseId } });
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - DECAY_DAYS);
        const changes = [];
        await this.ds.transaction(async (em) => {
            for (const r of roadmaps) {
                if (r.is_locked || r.current_status !== 'strong')
                    continue;
                const history = r.score_history ?? [];
                const lastEntry = history[history.length - 1];
                if (!lastEntry || new Date(lastEntry.date) > cutoff)
                    continue;
                await em.update(user_roadmap_entity_1.UserRoadmap, r.roadmap_id, { current_status: 'needs_review', last_updated_reason: 'assessment' });
                await em.insert(roadmap_update_log_entity_1.RoadmapUpdateLog, {
                    user_id: dto.user_id, section_id: r.section_id,
                    old_status: 'strong', new_status: 'needs_review', trigger_type: 'assessment',
                    score_at_change: r.last_score ?? null,
                    reason_note: `Knowledge decay: không học ${DECAY_DAYS}+ ngày`,
                });
                changes.push({ section_id: r.section_id, old_status: 'strong', new_status: 'needs_review', reason: 'decay' });
            }
        });
        if (changes.length > 0) {
            setImmediate(async () => {
                for (const c of changes) {
                    await this._generateRecommendations(dto.user_id, courseId, c.section_id, 'needs_review', 60)
                        .catch(() => { });
                }
            });
        }
        return {
            trigger: dto.trigger, updated: changes.length > 0, changes,
            message: changes.length ? `Weekly refresh: ${changes.length} sections decayed` : 'Không có section nào bị decay',
        };
    }
    async _calcMasteryScore(userId, sectionId, overrideScore) {
        const correctRate = overrideScore !== undefined ? overrideScore : await this._getAvgScore(userId, sectionId);
        const [timeRow] = await this.ds.query(`
      SELECT AVG(ulp.time_spent_min) AS avg_time
      FROM user_lesson_progress ulp
      JOIN lessons l ON l.lesson_id = ulp.lesson_id
      WHERE ulp.user_id = ? AND l.section_id = ? AND ulp.time_spent_min > 0
    `, [userId, sectionId]);
        const avgTime = Number(timeRow?.avg_time ?? 15);
        const speedScore = Math.max(0, Math.min(100, 100 - (avgTime - 10) * 3));
        const [attemptRow] = await this.ds.query(`
      SELECT AVG(attempt_count) AS avg_attempts
      FROM (
        SELECT exercise_id, COUNT(*) AS attempt_count
        FROM code_submissions
        WHERE user_id = ? AND submission_type = 'submit'
          AND exercise_id IN (SELECT exercise_id FROM exercises WHERE section_id = ? AND is_active = 1)
        GROUP BY exercise_id
      ) t
    `, [userId, sectionId]);
        const avgAttempts = Number(attemptRow?.avg_attempts ?? 1);
        const retryPenalty = Math.max(0, 100 - (avgAttempts - 1) * 20);
        const mastery = Math.round(correctRate * 0.5 +
            speedScore * 0.3 +
            retryPenalty * 0.2);
        this.logger.log(`[mastery] section=${sectionId} user=${userId} ` +
            `correct=${correctRate} speed=${speedScore} retry=${retryPenalty} → mastery=${mastery}`);
        return Math.min(100, Math.max(0, mastery));
    }
    async _getAvgScore(userId, sectionId) {
        const [row] = await this.ds.query(`
      SELECT ROUND(AVG(cs.score)) AS avg_score
      FROM code_submissions cs
      JOIN exercises e ON e.exercise_id = cs.exercise_id
      WHERE cs.user_id = ? AND e.section_id = ? AND cs.submission_type = 'submit'
    `, [userId, sectionId]);
        return Number(row?.avg_score ?? 0);
    }
    async _getAttemptCount(userId, sectionId) {
        const [row] = await this.ds.query(`
      SELECT COUNT(*) AS cnt FROM code_submissions cs
      JOIN exercises e ON e.exercise_id = cs.exercise_id
      WHERE cs.user_id = ? AND e.section_id = ? AND cs.submission_type = 'submit'
    `, [userId, sectionId]);
        return Number(row?.cnt ?? 0);
    }
    async _generateRecommendations(userId, courseId, sectionId, status, mastery) {
        const [sectionRow] = await this.ds.query(`SELECT section_name, topic_tag FROM course_sections WHERE section_id = ?`, [sectionId]);
        if (!sectionRow)
            return;
        const sectionName = sectionRow.section_name;
        await this.ds.query(`DELETE FROM learning_recommendations
       WHERE user_id=? AND course_id=? AND target_id=? AND target_type='section' AND is_acted_on=0`, [userId, courseId, sectionId]);
        const now = new Date();
        const expire = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        if (status === 'weak') {
            await this.ds.query(`
        INSERT INTO learning_recommendations
          (user_id, course_id, rec_type, target_type, target_id, reason, priority, source, expires_at)
        VALUES (?, ?, 'review_section', 'section', ?, ?, 9, 'rule_based', ?)
      `, [
                userId, courseId, sectionId,
                `Bạn chỉ đạt ${mastery}/100 ở "${sectionName}". Nên ôn lại trước khi học tiếp để không bị hổng kiến thức.`,
                expire,
            ]);
            await this.ds.query(`
        INSERT INTO learning_recommendations
          (user_id, course_id, rec_type, target_type, target_id, reason, priority, source, expires_at)
        VALUES (?, ?, 'weak_topic_drill', 'section', ?, ?, 8, 'rule_based', ?)
      `, [
                userId, courseId, sectionId,
                `Làm thêm bài tập về "${sectionName}" để củng cố — bắt đầu từ bài dễ nhất.`,
                expire,
            ]);
        }
        else if (status === 'needs_review') {
            await this.ds.query(`
        INSERT INTO learning_recommendations
          (user_id, course_id, rec_type, target_type, target_id, reason, priority, source, expires_at)
        VALUES (?, ?, 'review_section', 'section', ?, ?, 7, 'rule_based', ?)
      `, [
                userId, courseId, sectionId,
                `Điểm của bạn ở "${sectionName}" là ${mastery}/100. Xem lại 1-2 bài để vững hơn trước khi tiếp tục.`,
                expire,
            ]);
        }
        else if (status === 'normal') {
            const [nextSection] = await this.ds.query(`
        SELECT cs.section_id, cs.section_name
        FROM user_roadmap ur
        JOIN course_sections cs ON cs.section_id = ur.section_id
        WHERE ur.user_id = ? AND ur.course_id = ? AND ur.current_status IN ('normal','focus')
          AND cs.display_order > (SELECT display_order FROM course_sections WHERE section_id = ?)
          AND ur.section_id NOT IN (
            SELECT section_id FROM user_section_progress WHERE user_id = ? AND is_completed = 1
          )
        ORDER BY cs.display_order ASC LIMIT 1
      `, [userId, courseId, sectionId, userId]);
            if (nextSection) {
                await this.ds.query(`
          INSERT INTO learning_recommendations
            (user_id, course_id, rec_type, target_type, target_id, reason, priority, source, expires_at)
          VALUES (?, ?, 'next_lesson', 'section', ?, ?, 6, 'rule_based', ?)
        `, [
                    userId, courseId, nextSection.section_id,
                    `Bạn đã hoàn thành "${sectionName}". Tiếp tục với "${nextSection.section_name}"!`,
                    expire,
                ]);
            }
        }
        else if (status === 'strong') {
            await this.ds.query(`
        INSERT INTO learning_recommendations
          (user_id, course_id, rec_type, target_type, target_id, reason, priority, source, expires_at)
        VALUES (?, ?, 'challenge', 'section', ?, ?, 5, 'rule_based', ?)
      `, [
                userId, courseId, sectionId,
                `🔥 Xuất sắc! Bạn thành thạo "${sectionName}" (${mastery}/100). Thử sức với bài nâng cao!`,
                expire,
            ]);
        }
        this.logger.log(`[recommendations] generated for user=${userId} section=${sectionId} status=${status}`);
    }
    async _fetchProgressData(userId, courseId) {
        const [courseProgress, sectionProgress, lessonProgress] = await Promise.all([
            this.ds.query(`SELECT * FROM user_course_progress WHERE user_id=? AND course_id=?`, [userId, courseId]),
            this.ds.query(`
        SELECT usp.* FROM user_section_progress usp
        JOIN course_sections cs ON cs.section_id=usp.section_id
        WHERE usp.user_id=? AND cs.course_id=?
      `, [userId, courseId]),
            this.ds.query(`
        SELECT ulp.lesson_id, ulp.is_completed FROM user_lesson_progress ulp
        JOIN lessons l ON l.lesson_id=ulp.lesson_id
        JOIN course_sections cs ON cs.section_id=l.section_id
        WHERE ulp.user_id=? AND cs.course_id=? AND ulp.is_completed=1
      `, [userId, courseId]),
        ]);
        return {
            course: courseProgress[0] ?? null,
            sectionMap: new Map(sectionProgress.map(s => [s.section_id, s])),
            completedLessonIds: new Set(lessonProgress.map(l => l.lesson_id)),
        };
    }
    _buildSectionView(roadmap, progressData) {
        const sp = progressData.sectionMap.get(roadmap.section_id);
        const section = roadmap.section;
        return {
            roadmap_id: roadmap.roadmap_id,
            section_id: roadmap.section_id,
            section_name: section?.section_name,
            topic_tag: section?.topic_tag,
            display_order: section?.display_order,
            initial_status: roadmap.initial_status,
            current_status: roadmap.current_status,
            badge: this._badge(roadmap.current_status),
            mastery_score: roadmap.mastery_score,
            last_score: roadmap.last_score,
            attempt_count: roadmap.attempt_count,
            estimated_hours: roadmap.estimated_hours,
            progress: {
                completion_pct: sp?.completion_pct ?? 0,
                exercises_done: sp?.exercises_done ?? 0,
                total_exercises: sp?.total_exercises ?? 0,
                best_score: sp?.best_score ?? null,
                is_completed: !!sp?.is_completed,
                started: !!sp,
            },
            priority_order: roadmap.priority_order,
            is_locked: !!roadmap.is_locked,
            last_updated: roadmap.updated_at,
        };
    }
    _buildSummary(sections, course) {
        const statusCount = { strong: 0, needs_review: 0, normal: 0, weak: 0, focus: 0, skip: 0 };
        let completedSections = 0, totalFocusHours = 0, remainingHours = 0;
        for (const s of sections) {
            statusCount[s.current_status]++;
            if (s.progress.is_completed)
                completedSections++;
            if (s.estimated_hours && s.current_status !== 'skip') {
                totalFocusHours += Number(s.estimated_hours);
                if (!s.progress.is_completed)
                    remainingHours += Number(s.estimated_hours);
            }
        }
        const completionPct = sections.length ? Math.round((completedSections / sections.length) * 100) : 0;
        const scored = sections.filter(s => s.mastery_score !== null);
        return {
            total_sections: sections.length,
            completed_sections: completedSections,
            completion_pct: completionPct,
            status_breakdown: statusCount,
            total_focus_hours: parseFloat(totalFocusHours.toFixed(1)),
            remaining_hours: parseFloat(remainingHours.toFixed(1)),
            avg_mastery: scored.length
                ? Math.round(scored.reduce((a, s) => a + s.mastery_score, 0) / scored.length)
                : null,
        };
    }
    _pickNext(roadmaps, progressData, currentSectionId) {
        const PRIORITY = {
            weak: 1, needs_review: 2, focus: 3, normal: 4, skip: 99, strong: 98,
        };
        const candidates = roadmaps
            .filter(r => !r.is_locked && r.section_id !== currentSectionId)
            .filter(r => {
            const sp = progressData.sectionMap.get(r.section_id);
            return !sp?.is_completed;
        })
            .sort((a, b) => {
            const pa = PRIORITY[a.current_status] ?? 99;
            const pb = PRIORITY[b.current_status] ?? 99;
            return pa !== pb ? pa - pb : (a.priority_order ?? 99) - (b.priority_order ?? 99);
        });
        const next = candidates[0];
        if (!next)
            return null;
        const section = next.section;
        return {
            section_id: next.section_id,
            section_name: section?.section_name,
            topic_tag: section?.topic_tag,
            current_status: next.current_status,
            badge: this._badge(next.current_status),
            mastery_score: next.mastery_score,
            estimated_hours: next.estimated_hours,
            reason: this._nextReason(next.current_status),
            action_url: `/learn/${next.course_id}/sections/${next.section_id}`,
        };
    }
    _scoreToStatus(score) {
        if (score >= THRESHOLD.STRONG)
            return 'strong';
        if (score >= THRESHOLD.NEEDS_REVIEW)
            return 'needs_review';
        if (score >= THRESHOLD.NORMAL)
            return 'normal';
        return 'weak';
    }
    _badge(status) {
        const map = {
            strong: { color: 'green', label: '✅ Đã thành thạo' },
            needs_review: { color: 'orange', label: '🔶 Nên xem lại' },
            normal: { color: 'gray', label: '📖 Cần học' },
            weak: { color: 'red', label: '🔴 Cần học lại' },
            focus: { color: 'blue', label: '🎯 Ưu tiên' },
            skip: { color: 'gray', label: '⬜ Có thể bỏ qua' },
        };
        return map[status] ?? { color: 'gray', label: status };
    }
    _nextReason(status) {
        const map = {
            weak: '🔴 Kết quả yếu — cần học lại ngay',
            needs_review: '🔶 Cần xem lại để củng cố kiến thức',
            focus: '🎯 Topic bạn muốn tập trung',
            normal: '📖 Tiếp tục theo lộ trình',
            strong: '✅ Ôn lại để không quên',
        };
        return map[status] ?? 'Tiếp tục học';
    }
};
exports.LearningPathService = LearningPathService;
exports.LearningPathService = LearningPathService = LearningPathService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_roadmap_entity_1.UserRoadmap, 'premium')),
    __param(1, (0, typeorm_1.InjectRepository)(course_section_entity_1.CourseSection, 'premium')),
    __param(2, (0, typeorm_1.InjectRepository)(course_entity_1.Course, 'premium')),
    __param(3, (0, typeorm_1.InjectRepository)(roadmap_update_log_entity_1.RoadmapUpdateLog, 'premium')),
    __param(4, (0, typeorm_1.InjectRepository)(assessment_result_entity_1.AssessmentResult, 'premium')),
    __param(5, (0, typeorm_1.InjectDataSource)('premium')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], LearningPathService);
//# sourceMappingURL=learning-path.service.js.map