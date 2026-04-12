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
var LessonService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const lesson_entity_1 = require("./entities/lesson.entity");
const exercise_entity_1 = require("./entities/exercise.entity");
const user_lesson_progress_entity_1 = require("./entities/user-lesson-progress.entity");
const user_section_progress_entity_1 = require("./entities/user-section-progress.entity");
const code_submission_entity_1 = require("./entities/code-submission.entity");
const JUDGE_BASE = process.env.JUDGE_URL || 'http://localhost:3002';
const NESTJS_BASE = process.env.NESTJS_SELF_URL || 'http://localhost:4000/api';
let LessonService = LessonService_1 = class LessonService {
    constructor(lessonRepo, exerciseRepo, lpRepo, spRepo, submissionRepo, ds, http) {
        this.lessonRepo = lessonRepo;
        this.exerciseRepo = exerciseRepo;
        this.lpRepo = lpRepo;
        this.spRepo = spRepo;
        this.submissionRepo = submissionRepo;
        this.ds = ds;
        this.http = http;
        this.logger = new common_1.Logger(LessonService_1.name);
    }
    async getLessonsBySection(sectionId, userId) {
        const lessons = await this.lessonRepo.find({
            where: { section_id: sectionId, is_active: 1 },
            order: { display_order: 'ASC' },
        });
        if (!lessons.length)
            return { lessons: [] };
        const lessonIds = lessons.map(l => l.lesson_id);
        const progresses = await this.ds.query(`SELECT lesson_id, is_completed, theory_viewed, time_spent_min
       FROM user_lesson_progress
       WHERE user_id = ? AND lesson_id IN (${lessonIds.map(() => '?').join(',')})`, [userId, ...lessonIds]);
        const progressMap = new Map(progresses.map(p => [p.lesson_id, p]));
        const exCounts = await this.ds.query(`SELECT e.lesson_id,
              COUNT(DISTINCT e.exercise_id) AS total,
              COUNT(DISTINCT CASE WHEN cs.status='accepted' AND cs.user_id=? THEN cs.exercise_id END) AS passed
       FROM exercises e
       LEFT JOIN code_submissions cs ON cs.exercise_id = e.exercise_id AND cs.user_id = ?
       WHERE e.lesson_id IN (${lessonIds.map(() => '?').join(',')}) AND e.is_active = 1
       GROUP BY e.lesson_id`, [userId, userId, ...lessonIds]);
        const exMap = new Map(exCounts.map(r => [r.lesson_id, r]));
        return {
            lessons: lessons.map(l => {
                const p = progressMap.get(l.lesson_id);
                const ex = exMap.get(l.lesson_id);
                return {
                    lesson_id: l.lesson_id,
                    lesson_title: l.lesson_title,
                    slug: l.slug,
                    estimated_minutes: l.estimated_minutes,
                    xp_reward: l.xp_reward,
                    display_order: l.display_order,
                    is_completed: !!p?.is_completed,
                    theory_viewed: !!p?.theory_viewed,
                    time_spent_min: p?.time_spent_min ?? 0,
                    exercises_total: Number(ex?.total ?? 0),
                    exercises_passed: Number(ex?.passed ?? 0),
                };
            }),
        };
    }
    async getLessonDetail(lessonId, userId) {
        const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId, is_active: 1 } });
        if (!lesson)
            throw new common_1.NotFoundException('Bài học không tồn tại');
        const exercises = await this.exerciseRepo.find({
            where: { lesson_id: lessonId, is_active: 1 },
            order: { display_order: 'ASC' },
        });
        const exerciseIds = exercises.map(e => e.exercise_id);
        let sampleCases = [];
        if (exerciseIds.length > 0) {
            sampleCases = await this.ds.query(`SELECT exercise_id, \`input\`, expected_output FROM test_cases
         WHERE exercise_id IN (${exerciseIds.map(() => '?').join(',')}) AND is_sample=1
         ORDER BY exercise_id, display_order`, exerciseIds);
        }
        const sampleMap = new Map();
        for (const tc of sampleCases) {
            if (!sampleMap.has(tc.exercise_id))
                sampleMap.set(tc.exercise_id, []);
            sampleMap.get(tc.exercise_id).push({ input: tc.input, expected_output: tc.expected_output });
        }
        let latestSubs = [];
        if (exerciseIds.length > 0) {
            latestSubs = await this.ds.query(`SELECT cs.exercise_id, cs.status, cs.score, cs.submitted_at
         FROM code_submissions cs
         INNER JOIN (
           SELECT exercise_id, MAX(submitted_at) AS max_at
           FROM code_submissions WHERE user_id=? AND submission_type='submit' GROUP BY exercise_id
         ) lx ON cs.exercise_id=lx.exercise_id AND cs.submitted_at=lx.max_at
         WHERE cs.user_id=?`, [userId, userId]);
        }
        const subMap = new Map(latestSubs.map(s => [s.exercise_id, s]));
        const hintsMap = new Map();
        if (exerciseIds.length > 0) {
            const hints = await this.ds.query(`SELECT exercise_id, hint_text, hint_cost, display_order FROM exercise_hints
         WHERE exercise_id IN (${exerciseIds.map(() => '?').join(',')})
         ORDER BY exercise_id, display_order`, exerciseIds);
            for (const h of hints) {
                if (!hintsMap.has(h.exercise_id))
                    hintsMap.set(h.exercise_id, []);
                hintsMap.get(h.exercise_id).push(h);
            }
        }
        const lessonProgress = await this.lpRepo.findOne({ where: { user_id: userId, lesson_id: lessonId } });
        let submissionHistory = [];
        if (exerciseIds.length > 0) {
            submissionHistory = await this.ds.query(`SELECT cs.submission_id, cs.exercise_id, e.title AS exercise_title,
                cs.status, cs.score, cs.test_cases_passed, cs.total_test_cases,
                cs.execution_time_ms, cs.language, cs.ai_feedback, cs.submitted_at
         FROM code_submissions cs
         JOIN exercises e ON e.exercise_id = cs.exercise_id
         WHERE cs.user_id=? AND cs.exercise_id IN (${exerciseIds.map(() => '?').join(',')})
           AND cs.submission_type='submit'
         ORDER BY cs.submitted_at DESC LIMIT 50`, [userId, ...exerciseIds]);
        }
        const [prevLesson, nextLesson] = await Promise.all([
            this.ds.query(`SELECT lesson_id, lesson_title FROM lessons
         WHERE section_id=? AND display_order<? AND is_active=1 ORDER BY display_order DESC LIMIT 1`, [lesson.section_id, lesson.display_order]),
            this.ds.query(`SELECT lesson_id, lesson_title FROM lessons
         WHERE section_id=? AND display_order>? AND is_active=1 ORDER BY display_order ASC LIMIT 1`, [lesson.section_id, lesson.display_order]),
        ]);
        return {
            lesson: {
                lesson_id: lesson.lesson_id,
                lesson_title: lesson.lesson_title,
                content: lesson.content,
                estimated_minutes: lesson.estimated_minutes,
                xp_reward: lesson.xp_reward,
                display_order: lesson.display_order,
            },
            exercises: exercises.map(ex => ({
                exercise_id: ex.exercise_id,
                title: ex.title,
                description: ex.description,
                input_format: ex.input_format,
                output_format: ex.output_format,
                difficulty: ex.difficulty,
                language_code: ex.language_code,
                initial_code: ex.initial_code,
                time_limit_sec: ex.time_limit_sec,
                memory_limit_mb: ex.memory_limit_mb,
                xp_reward: ex.xp_reward,
                hints: hintsMap.get(ex.exercise_id) ?? [],
                sample_cases: sampleMap.get(ex.exercise_id) ?? [],
                user_status: subMap.get(ex.exercise_id)?.status ?? 'not_started',
            })),
            progress: {
                theory_viewed: !!lessonProgress?.theory_viewed,
                is_completed: !!lessonProgress?.is_completed,
                time_spent_min: lessonProgress?.time_spent_min ?? 0,
                started_at: lessonProgress?.started_at ?? null,
                completed_at: lessonProgress?.completed_at ?? null,
            },
            submission_history: submissionHistory.map(s => ({
                submission_id: s.submission_id,
                exercise_id: s.exercise_id,
                exercise_title: s.exercise_title,
                status: s.status,
                score: s.score,
                test_cases_passed: s.test_cases_passed,
                total_test_cases: s.total_test_cases,
                execution_time_ms: s.execution_time_ms,
                language: s.language,
                ai_feedback: s.ai_feedback ? (() => { try {
                    return JSON.parse(s.ai_feedback);
                }
                catch {
                    return null;
                } })() : null,
                submitted_at: s.submitted_at,
            })),
            navigation: { prev: prevLesson[0] ?? null, next: nextLesson[0] ?? null },
        };
    }
    async markTheoryViewed(lessonId, dto) {
        const timeMin = dto.time_spent_min ?? 0;
        await this.ds.query(`INSERT INTO user_lesson_progress (user_id, lesson_id, theory_viewed, time_spent_min)
       VALUES (?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE
         theory_viewed  = 1,
         time_spent_min = time_spent_min + VALUES(time_spent_min),
         last_accessed  = CURRENT_TIMESTAMP`, [dto.user_id, lessonId, timeMin]);
        const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId } });
        if (lesson) {
            await this.ds.query(`UPDATE user_course_progress
         SET current_lesson_id=?, current_section_id=?,
             total_time_minutes = total_time_minutes + ?,
             last_accessed=CURRENT_TIMESTAMP
         WHERE user_id=? AND course_id=(
           SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1
         )`, [lessonId, lesson.section_id, timeMin, dto.user_id, lesson.section_id]);
        }
        return { viewed: true, lesson_id: lessonId };
    }
    async runCode(dto, authToken) {
        const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id, is_active: 1 } });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise không tồn tại');
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${JUDGE_BASE}/api/compile`, {
                code: dto.code, language: dto.language || exercise.language_code, input: dto.input ?? '',
            }, { headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) } }));
            return data;
        }
        catch (err) {
            this.logger.warn(`[run] Judge error: ${err.message}`);
            return { success: false, error: 'Compiler service không phản hồi', output: '' };
        }
    }
    async submitExercise(dto, authToken) {
        const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id, is_active: 1 } });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise không tồn tại');
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${JUDGE_BASE}/api/submit`, {
                exercise_id: dto.exercise_id, submitted_code: dto.submitted_code,
                language: dto.language || exercise.language_code, user_id: dto.user_id,
            }, {
                headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) },
                timeout: 60_000,
            }));
            return data;
        }
        catch (err) {
            this.logger.warn(`[submit] Judge error: ${err.message}`);
            throw new common_1.BadRequestException('Compiler service không phản hồi. Thử lại sau.');
        }
    }
    async markExerciseCompleted(dto) {
        const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id } });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise không tồn tại');
        const status = dto.pass_percentage >= 70 ? 'accepted' : 'wrong_answer';
        const score = dto.pass_percentage;
        let savedSubmissionId;
        await this.ds.transaction(async (em) => {
            const sub = em.create(code_submission_entity_1.CodeSubmission, {
                user_id: dto.user_id,
                exercise_id: dto.exercise_id,
                submitted_code: dto.submitted_code,
                language: dto.language,
                submission_type: 'submit',
                status, score,
                execution_time_ms: dto.execution_time_ms ?? null,
                memory_used_mb: dto.memory_used_mb ?? null,
                test_cases_passed: dto.test_cases_passed,
                total_test_cases: dto.total_test_cases,
                ai_feedback: dto.ai_feedback ? JSON.stringify(dto.ai_feedback) : null,
            });
            const saved = await em.save(sub);
            savedSubmissionId = saved.submission_id;
            if (status === 'accepted') {
                const [{ prev }] = await em.query(`SELECT COUNT(*) AS prev FROM code_submissions
           WHERE user_id=? AND exercise_id=? AND status='accepted' AND submission_id!=?`, [dto.user_id, dto.exercise_id, saved.submission_id]);
                if (Number(prev) === 0) {
                    const xp = exercise.xp_reward ?? 10;
                    await em.query(`UPDATE users SET total_xp=total_xp+? WHERE user_id=?`, [xp, dto.user_id]);
                    await em.query(`INSERT INTO user_xp_log (user_id,xp_amount,source,ref_id) VALUES (?,?,'exercise',?)`, [dto.user_id, xp, saved.submission_id]);
                }
            }
            if (exercise.lesson_id) {
                await em.query(`INSERT INTO user_lesson_progress (user_id, lesson_id, theory_viewed, time_spent_min)
           VALUES (?, ?, 1, 0)
           ON DUPLICATE KEY UPDATE last_accessed = CURRENT_TIMESTAMP`, [dto.user_id, exercise.lesson_id]);
            }
        });
        if (status === 'accepted' && exercise.lesson_id) {
            const [{ total }] = await this.ds.query(`SELECT COUNT(*) AS total FROM exercises WHERE lesson_id=? AND is_active=1`, [exercise.lesson_id]);
            const [{ done }] = await this.ds.query(`SELECT COUNT(DISTINCT cs.exercise_id) AS done
         FROM code_submissions cs
         JOIN exercises e ON e.exercise_id = cs.exercise_id
         WHERE cs.user_id=? AND e.lesson_id=? AND cs.status='accepted'`, [dto.user_id, exercise.lesson_id]);
            const allDone = Number(done) >= Number(total);
            this.logger.log(`[lesson-progress] lessonId=${exercise.lesson_id} done=${done}/${total} allDone=${allDone}`);
            await this.ds.query(`UPDATE user_lesson_progress
         SET is_completed = ?,
             completed_at = IF(? = 1 AND completed_at IS NULL, NOW(), completed_at),
             last_accessed = CURRENT_TIMESTAMP
         WHERE user_id=? AND lesson_id=?`, [allDone ? 1 : 0, allDone ? 1 : 0, dto.user_id, exercise.lesson_id]);
        }
        if (exercise.section_id)
            await this._updateSectionProgress(dto.user_id, exercise.section_id);
        let roadmapUpdate = null;
        if (exercise.section_id) {
            roadmapUpdate = await this._checkAndTriggerSectionComplete(dto.user_id, exercise.section_id);
        }
        if (status === 'accepted')
            await this._updateStreak(dto.user_id);
        let nextRecommendation = null;
        try {
            const [rec] = await this.ds.query(`SELECT rec_id, rec_type, target_type, target_id, reason, priority
         FROM learning_recommendations
         WHERE user_id=? AND is_dismissed=0 AND is_acted_on=0
           AND (expires_at IS NULL OR expires_at > NOW())
         ORDER BY priority DESC LIMIT 1`, [dto.user_id]);
            nextRecommendation = rec ?? null;
        }
        catch { }
        this.logger.log(`[mark-completed] user=${dto.user_id} ex=${dto.exercise_id} status=${status}`);
        return {
            status, score,
            xp_earned: status === 'accepted' ? (exercise.xp_reward ?? 10) : 0,
            submission_id: savedSubmissionId,
            lesson_progress: await this._getLessonProgressSummary(dto.user_id, exercise.lesson_id),
            roadmap_update: roadmapUpdate,
            next_recommendation: nextRecommendation,
        };
    }
    async completeLesson(lessonId, dto) {
        const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId } });
        if (!lesson)
            throw new common_1.NotFoundException('Bài học không tồn tại');
        const timeMin = dto.time_spent_min ?? 0;
        await this.ds.query(`INSERT INTO user_lesson_progress (user_id,lesson_id,theory_viewed,is_completed,completed_at,time_spent_min)
       VALUES (?,?,1,1,NOW(),?)
       ON DUPLICATE KEY UPDATE
         theory_viewed=1, is_completed=1,
         completed_at=IF(completed_at IS NULL,NOW(),completed_at),
         time_spent_min=time_spent_min+VALUES(time_spent_min),
         last_accessed=CURRENT_TIMESTAMP`, [dto.user_id, lessonId, timeMin]);
        const [{ already }] = await this.ds.query(`SELECT COUNT(*) AS already FROM user_xp_log WHERE user_id=? AND source='lesson' AND ref_id=?`, [dto.user_id, lessonId]);
        if (Number(already) === 0) {
            const xp = lesson.xp_reward ?? 10;
            await this.ds.query(`UPDATE users SET total_xp=total_xp+? WHERE user_id=?`, [xp, dto.user_id]);
            await this.ds.query(`INSERT INTO user_xp_log (user_id,xp_amount,source,ref_id) VALUES (?,?,'lesson',?)`, [dto.user_id, xp, lessonId]);
        }
        const [courseRow] = await this.ds.query(`SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`, [lesson.section_id]);
        if (courseRow) {
            await this.ds.query(`UPDATE user_course_progress
         SET total_time_minutes=total_time_minutes+?, last_accessed=CURRENT_TIMESTAMP
         WHERE user_id=? AND course_id=?`, [timeMin, dto.user_id, courseRow.course_id]);
        }
        await this._updateSectionProgress(dto.user_id, lesson.section_id);
        await this._checkAndTriggerSectionComplete(dto.user_id, lesson.section_id);
        await this._updateStreak(dto.user_id);
        return { completed: true, lesson_id: lessonId, xp_earned: lesson.xp_reward ?? 10 };
    }
    async getExerciseHistory(exerciseId, userId) {
        const history = await this.ds.query(`SELECT submission_id, status, score, test_cases_passed, total_test_cases,
              execution_time_ms, memory_used_mb, language, ai_feedback, submitted_at
       FROM code_submissions
       WHERE user_id=? AND exercise_id=? AND submission_type='submit'
       ORDER BY submitted_at DESC LIMIT 20`, [userId, exerciseId]);
        const [stats] = await this.ds.query(`SELECT COUNT(*) AS total_attempts,
              SUM(CASE WHEN status='accepted' THEN 1 ELSE 0 END) AS total_accepted,
              MAX(score) AS best_score,
              MIN(CASE WHEN status='accepted' THEN execution_time_ms END) AS best_time_ms
       FROM code_submissions
       WHERE user_id=? AND exercise_id=? AND submission_type='submit'`, [userId, exerciseId]);
        return {
            exercise_id: exerciseId,
            stats: {
                total_attempts: Number(stats?.total_attempts ?? 0),
                total_accepted: Number(stats?.total_accepted ?? 0),
                best_score: stats?.best_score ?? 0,
                best_time_ms: stats?.best_time_ms ?? null,
            },
            history: history.map(s => ({
                submission_id: s.submission_id,
                status: s.status,
                score: s.score,
                test_cases_passed: s.test_cases_passed,
                total_test_cases: s.total_test_cases,
                execution_time_ms: s.execution_time_ms,
                memory_used_mb: s.memory_used_mb,
                language: s.language,
                ai_feedback: s.ai_feedback ? (() => { try {
                    return JSON.parse(s.ai_feedback);
                }
                catch {
                    return null;
                } })() : null,
                submitted_at: s.submitted_at,
            })),
        };
    }
    async getDashboard(courseId, userId) {
        const [courseProgress] = await this.ds.query(`SELECT * FROM user_course_progress WHERE user_id=? AND course_id=?`, [userId, courseId]);
        let nextRecommended = null;
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.get(`${NESTJS_BASE}/learning-path/${courseId}/next?userId=${userId}`));
            nextRecommended = data.next_recommended ?? null;
        }
        catch { }
        const [streakRow] = await this.ds.query(`SELECT current_streak, updated_at FROM user_streaks WHERE user_id=? LIMIT 1`, [userId]);
        const urgentSections = await this.ds.query(`SELECT ur.section_id, cs.section_name, ur.current_status, ur.mastery_score
       FROM user_roadmap ur JOIN course_sections cs ON cs.section_id=ur.section_id
       WHERE ur.user_id=? AND ur.course_id=? AND ur.current_status IN ('weak','needs_review')
       ORDER BY FIELD(ur.current_status,'weak','needs_review'), ur.priority_order LIMIT 5`, [userId, courseId]);
        const recentLesson = courseProgress?.current_lesson_id
            ? await this.lessonRepo.findOne({ where: { lesson_id: courseProgress.current_lesson_id } })
            : null;
        const [xpToday] = await this.ds.query(`SELECT COALESCE(SUM(xp_amount),0) AS xp_today FROM user_xp_log
       WHERE user_id=? AND DATE(earned_at)=CURDATE()`, [userId]);
        const dailyTime = await this.ds.query(`SELECT DATE(ulp.last_accessed) AS study_date, SUM(ulp.time_spent_min) AS minutes
       FROM user_lesson_progress ulp
       JOIN lessons l ON l.lesson_id=ulp.lesson_id
       JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE ulp.user_id=? AND cs.course_id=?
         AND ulp.last_accessed >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(ulp.last_accessed)
       ORDER BY study_date DESC`, [userId, courseId]);
        return {
            user_id: userId, course_id: courseId,
            today: {
                next_recommended: nextRecommended,
                resume_lesson: recentLesson ? { lesson_id: recentLesson.lesson_id, lesson_title: recentLesson.lesson_title } : null,
                xp_today: Number(xpToday?.xp_today ?? 0),
            },
            progress: {
                completion_pct: Number(courseProgress?.completion_pct ?? 0),
                lessons_completed: courseProgress?.lessons_completed ?? 0,
                exercises_completed: courseProgress?.exercises_completed ?? 0,
                total_time_minutes: courseProgress?.total_time_minutes ?? 0,
            },
            streak: { current_streak: streakRow?.current_streak ?? 0, last_updated: streakRow?.updated_at ?? null },
            alerts: urgentSections.map(s => ({
                section_id: s.section_id, section_name: s.section_name,
                status: s.current_status, mastery_score: s.mastery_score,
                message: s.current_status === 'weak' ? '🔴 Cần ôn lại ngay' : '🔶 Nên xem lại sớm',
            })),
            daily_study_time: dailyTime,
        };
    }
    async _updateSectionProgress(userId, sectionId) {
        const [{ tl }] = await this.ds.query(`SELECT COUNT(*) AS tl FROM lessons WHERE section_id=? AND is_active=1`, [sectionId]);
        const [{ dl }] = await this.ds.query(`SELECT COUNT(*) AS dl FROM user_lesson_progress ulp JOIN lessons l ON l.lesson_id=ulp.lesson_id
       WHERE ulp.user_id=? AND l.section_id=? AND ulp.is_completed=1`, [userId, sectionId]);
        const [{ te }] = await this.ds.query(`SELECT COUNT(*) AS te FROM exercises WHERE section_id=? AND is_active=1`, [sectionId]);
        const [{ de }] = await this.ds.query(`SELECT COUNT(DISTINCT cs.exercise_id) AS de FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.status='accepted'`, [userId, sectionId]);
        const [{ best }] = await this.ds.query(`SELECT MAX(cs.score) AS best FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.submission_type='submit'`, [userId, sectionId]);
        const pct = Number(tl) > 0 ? Math.round((Number(dl) / Number(tl)) * 100) : 0;
        const done = pct >= 100;
        await this.ds.query(`INSERT INTO user_section_progress (user_id,section_id,completion_pct,exercises_done,total_exercises,best_score,is_completed,completed_at)
       VALUES (?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         completion_pct=VALUES(completion_pct), exercises_done=VALUES(exercises_done),
         total_exercises=VALUES(total_exercises), best_score=GREATEST(COALESCE(best_score,0),VALUES(best_score)),
         is_completed=VALUES(is_completed),
         completed_at=IF(VALUES(is_completed)=1 AND completed_at IS NULL,VALUES(completed_at),completed_at),
         last_accessed=CURRENT_TIMESTAMP`, [userId, sectionId, pct, Number(de), Number(te), best ?? 0, done ? 1 : 0, done ? new Date() : null]);
        const [cr] = await this.ds.query(`SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`, [sectionId]);
        if (cr)
            await this._updateCourseProgress(userId, cr.course_id);
    }
    async _updateCourseProgress(userId, courseId) {
        const [{ total_l }] = await this.ds.query(`SELECT COUNT(*) AS total_l FROM lessons l JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE cs.course_id=? AND l.is_active=1`, [courseId]);
        const [{ done_l }] = await this.ds.query(`SELECT COUNT(*) AS done_l FROM user_lesson_progress ulp
       JOIN lessons l ON l.lesson_id=ulp.lesson_id JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE ulp.user_id=? AND cs.course_id=? AND ulp.is_completed=1`, [userId, courseId]);
        const [{ done_ex }] = await this.ds.query(`SELECT COUNT(DISTINCT cs.exercise_id) AS done_ex FROM code_submissions cs
       JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.course_id=? AND cs.status='accepted'`, [userId, courseId]);
        const pct = Number(total_l) > 0 ? Math.round((Number(done_l) / Number(total_l)) * 100) : 0;
        await this.ds.query(`INSERT INTO user_course_progress (user_id,course_id,completion_pct,lessons_completed,exercises_completed)
       VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         completion_pct=VALUES(completion_pct), lessons_completed=VALUES(lessons_completed),
         exercises_completed=VALUES(exercises_completed), last_accessed=CURRENT_TIMESTAMP`, [userId, courseId, pct, Number(done_l), Number(done_ex)]);
    }
    async _checkAndTriggerSectionComplete(userId, sectionId) {
        const [{ total }] = await this.ds.query(`SELECT COUNT(*) AS total FROM lessons WHERE section_id=? AND is_active=1`, [sectionId]);
        if (Number(total) === 0)
            return null;
        const [{ done }] = await this.ds.query(`SELECT COUNT(*) AS done FROM user_lesson_progress ulp JOIN lessons l ON l.lesson_id=ulp.lesson_id
       WHERE ulp.user_id=? AND l.section_id=? AND ulp.is_completed=1`, [userId, sectionId]);
        if (Number(done) < Number(total))
            return null;
        const [sr] = await this.ds.query(`SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`, [sectionId]);
        if (!sr)
            return null;
        const [{ avg }] = await this.ds.query(`SELECT ROUND(AVG(cs.score)) AS avg FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.submission_type='submit'`, [userId, sectionId]);
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${NESTJS_BASE}/learning-path/${sr.course_id}/update-roadmap`, { user_id: userId, trigger: 'section_complete', section_id: sectionId, section_score: Number(avg ?? 0) }, { headers: { 'Content-Type': 'application/json' } }));
            this.logger.log(`[section-complete] ✅ section=${sectionId}`);
            return data;
        }
        catch (err) {
            this.logger.warn(`[section-complete] failed: ${err.message}`);
            return null;
        }
    }
    async _getLessonProgressSummary(userId, lessonId) {
        if (!lessonId)
            return null;
        const [{ total }] = await this.ds.query(`SELECT COUNT(*) AS total FROM exercises WHERE lesson_id=? AND is_active=1`, [lessonId]);
        const [{ done }] = await this.ds.query(`SELECT COUNT(DISTINCT cs.exercise_id) AS done FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.lesson_id=? AND cs.status='accepted'`, [userId, lessonId]);
        return { completed_exercises: Number(done), total_exercises: Number(total), all_done: Number(done) >= Number(total) };
    }
    async _updateStreak(userId) {
        await this.ds.query(`
      INSERT INTO user_streaks (user_id,current_streak,longest_streak,last_activity_date) VALUES (?,1,1,CURDATE())
      ON DUPLICATE KEY UPDATE
        current_streak=IF(last_activity_date=CURDATE(),current_streak,
          IF(last_activity_date=DATE_SUB(CURDATE(),INTERVAL 1 DAY),current_streak+1,1)),
        longest_streak=GREATEST(longest_streak,
          IF(last_activity_date=DATE_SUB(CURDATE(),INTERVAL 1 DAY),current_streak+1,1)),
        last_activity_date=CURDATE()
    `, [userId]);
    }
};
exports.LessonService = LessonService;
exports.LessonService = LessonService = LessonService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson, 'premium')),
    __param(1, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise, 'premium')),
    __param(2, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress, 'premium')),
    __param(3, (0, typeorm_1.InjectRepository)(user_section_progress_entity_1.UserSectionProgress, 'premium')),
    __param(4, (0, typeorm_1.InjectRepository)(code_submission_entity_1.CodeSubmission, 'premium')),
    __param(5, (0, typeorm_1.InjectDataSource)('premium')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        axios_1.HttpService])
], LessonService);
//# sourceMappingURL=lesson.service.js.map