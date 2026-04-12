import {
  Injectable, Logger, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

import { Lesson }               from './entities/lesson.entity';
import { Exercise }             from './entities/exercise.entity';
import { UserLessonProgress }   from './entities/user-lesson-progress.entity';
import { UserSectionProgress }  from './entities/user-section-progress.entity';
import { CodeSubmission }       from './entities/code-submission.entity';

import {
  MarkViewedDto, CompleteLessonDto,
  MarkExerciseCompletedDto, SubmitExerciseDto, RunCodeDto,
} from './dto/lesson.dto';

const JUDGE_BASE  = process.env.JUDGE_URL       || 'http://localhost:3002';
const NESTJS_BASE = process.env.NESTJS_SELF_URL || 'http://localhost:4000/api';

@Injectable()
export class LessonService {
  private readonly logger = new Logger(LessonService.name);

  constructor(
    @InjectRepository(Lesson, 'premium')
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(Exercise, 'premium')
    private readonly exerciseRepo: Repository<Exercise>,
    @InjectRepository(UserLessonProgress, 'premium')
    private readonly lpRepo: Repository<UserLessonProgress>,
    @InjectRepository(UserSectionProgress, 'premium')
    private readonly spRepo: Repository<UserSectionProgress>,
    @InjectRepository(CodeSubmission, 'premium')
    private readonly submissionRepo: Repository<CodeSubmission>,
    @InjectDataSource('premium')
    private readonly ds: DataSource,
    private readonly http: HttpService,
  ) {}

  // ══════════════════════════════════════════════════════════════════════
  // 1. Danh sách bài học theo section
  // ══════════════════════════════════════════════════════════════════════
  async getLessonsBySection(sectionId: number, userId: number) {
    const lessons = await this.lessonRepo.find({
      where: { section_id: sectionId, is_active: 1 },
      order: { display_order: 'ASC' },
    });
    if (!lessons.length) return { lessons: [] };

    const lessonIds = lessons.map(l => l.lesson_id);

    const progresses = await this.ds.query<any[]>(
      `SELECT lesson_id, is_completed, theory_viewed, time_spent_min
       FROM user_lesson_progress
       WHERE user_id = ? AND lesson_id IN (${lessonIds.map(() => '?').join(',')})`,
      [userId, ...lessonIds],
    );
    const progressMap = new Map(progresses.map(p => [p.lesson_id, p]));

    // Số exercises pass/total cho từng lesson
    const exCounts = await this.ds.query<any[]>(
      `SELECT e.lesson_id,
              COUNT(DISTINCT e.exercise_id) AS total,
              COUNT(DISTINCT CASE WHEN cs.status='accepted' AND cs.user_id=? THEN cs.exercise_id END) AS passed
       FROM exercises e
       LEFT JOIN code_submissions cs ON cs.exercise_id = e.exercise_id AND cs.user_id = ?
       WHERE e.lesson_id IN (${lessonIds.map(() => '?').join(',')}) AND e.is_active = 1
       GROUP BY e.lesson_id`,
      [userId, userId, ...lessonIds],
    );
    const exMap = new Map(exCounts.map(r => [r.lesson_id, r]));

    return {
      lessons: lessons.map(l => {
        const p  = progressMap.get(l.lesson_id);
        const ex = exMap.get(l.lesson_id);
        return {
          lesson_id        : l.lesson_id,
          lesson_title     : l.lesson_title,
          slug             : l.slug,
          estimated_minutes: l.estimated_minutes,
          xp_reward        : l.xp_reward,
          display_order    : l.display_order,
          is_completed     : !!p?.is_completed,
          theory_viewed    : !!p?.theory_viewed,
          time_spent_min   : p?.time_spent_min ?? 0,
          exercises_total  : Number(ex?.total  ?? 0),
          exercises_passed : Number(ex?.passed ?? 0),
        };
      }),
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 2. Chi tiết bài học + lịch sử submit
  // ══════════════════════════════════════════════════════════════════════
  async getLessonDetail(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId, is_active: 1 } });
    if (!lesson) throw new NotFoundException('Bài học không tồn tại');

    const exercises = await this.exerciseRepo.find({
      where: { lesson_id: lessonId, is_active: 1 },
      order: { display_order: 'ASC' },
    });
    const exerciseIds = exercises.map(e => e.exercise_id);

    // Sample test cases
    let sampleCases: any[] = [];
    if (exerciseIds.length > 0) {
      sampleCases = await this.ds.query<any[]>(
        `SELECT exercise_id, \`input\`, expected_output FROM test_cases
         WHERE exercise_id IN (${exerciseIds.map(() => '?').join(',')}) AND is_sample=1
         ORDER BY exercise_id, display_order`,
        exerciseIds,
      );
    }
    const sampleMap = new Map<number, any[]>();
    for (const tc of sampleCases) {
      if (!sampleMap.has(tc.exercise_id)) sampleMap.set(tc.exercise_id, []);
      sampleMap.get(tc.exercise_id)!.push({ input: tc.input, expected_output: tc.expected_output });
    }

    // Latest submission per exercise
    let latestSubs: any[] = [];
    if (exerciseIds.length > 0) {
      latestSubs = await this.ds.query<any[]>(
        `SELECT cs.exercise_id, cs.status, cs.score, cs.submitted_at
         FROM code_submissions cs
         INNER JOIN (
           SELECT exercise_id, MAX(submitted_at) AS max_at
           FROM code_submissions WHERE user_id=? AND submission_type='submit' GROUP BY exercise_id
         ) lx ON cs.exercise_id=lx.exercise_id AND cs.submitted_at=lx.max_at
         WHERE cs.user_id=?`,
        [userId, userId],
      );
    }
    const subMap = new Map(latestSubs.map(s => [s.exercise_id, s]));

    // Hints
    const hintsMap = new Map<number, any[]>();
    if (exerciseIds.length > 0) {
      const hints = await this.ds.query<any[]>(
        `SELECT exercise_id, hint_text, hint_cost, display_order FROM exercise_hints
         WHERE exercise_id IN (${exerciseIds.map(() => '?').join(',')})
         ORDER BY exercise_id, display_order`,
        exerciseIds,
      );
      for (const h of hints) {
        if (!hintsMap.has(h.exercise_id)) hintsMap.set(h.exercise_id, []);
        hintsMap.get(h.exercise_id)!.push(h);
      }
    }

    const lessonProgress = await this.lpRepo.findOne({ where: { user_id: userId, lesson_id: lessonId } });

    // ✅ Lịch sử submit của lesson này
    let submissionHistory: any[] = [];
    if (exerciseIds.length > 0) {
      submissionHistory = await this.ds.query<any[]>(
        `SELECT cs.submission_id, cs.exercise_id, e.title AS exercise_title,
                cs.status, cs.score, cs.test_cases_passed, cs.total_test_cases,
                cs.execution_time_ms, cs.language, cs.ai_feedback, cs.submitted_at
         FROM code_submissions cs
         JOIN exercises e ON e.exercise_id = cs.exercise_id
         WHERE cs.user_id=? AND cs.exercise_id IN (${exerciseIds.map(() => '?').join(',')})
           AND cs.submission_type='submit'
         ORDER BY cs.submitted_at DESC LIMIT 50`,
        [userId, ...exerciseIds],
      );
    }

    const [prevLesson, nextLesson] = await Promise.all([
      this.ds.query<any[]>(
        `SELECT lesson_id, lesson_title FROM lessons
         WHERE section_id=? AND display_order<? AND is_active=1 ORDER BY display_order DESC LIMIT 1`,
        [lesson.section_id, lesson.display_order],
      ),
      this.ds.query<any[]>(
        `SELECT lesson_id, lesson_title FROM lessons
         WHERE section_id=? AND display_order>? AND is_active=1 ORDER BY display_order ASC LIMIT 1`,
        [lesson.section_id, lesson.display_order],
      ),
    ]);

    return {
      lesson: {
        lesson_id        : lesson.lesson_id,
        lesson_title     : lesson.lesson_title,
        content          : lesson.content,
        estimated_minutes: lesson.estimated_minutes,
        xp_reward        : lesson.xp_reward,
        display_order    : lesson.display_order,
      },
      exercises: exercises.map(ex => ({
        exercise_id    : ex.exercise_id,
        title          : ex.title,
        description    : ex.description,
        input_format   : ex.input_format,
        output_format  : ex.output_format,
        difficulty     : ex.difficulty,
        language_code  : ex.language_code,
        initial_code   : ex.initial_code,
        time_limit_sec : ex.time_limit_sec,
        memory_limit_mb: ex.memory_limit_mb,
        xp_reward      : ex.xp_reward,
        hints          : hintsMap.get(ex.exercise_id) ?? [],
        sample_cases   : sampleMap.get(ex.exercise_id) ?? [],
        user_status    : subMap.get(ex.exercise_id)?.status ?? 'not_started',
      })),
      progress: {
        theory_viewed : !!lessonProgress?.theory_viewed,
        is_completed  : !!lessonProgress?.is_completed,
        time_spent_min: lessonProgress?.time_spent_min ?? 0,
        started_at    : lessonProgress?.started_at ?? null,
        completed_at  : lessonProgress?.completed_at ?? null,
      },
      submission_history: submissionHistory.map(s => ({
        submission_id    : s.submission_id,
        exercise_id      : s.exercise_id,
        exercise_title   : s.exercise_title,
        status           : s.status,
        score            : s.score,
        test_cases_passed: s.test_cases_passed,
        total_test_cases : s.total_test_cases,
        execution_time_ms: s.execution_time_ms,
        language         : s.language,
        ai_feedback      : s.ai_feedback ? (() => { try { return JSON.parse(s.ai_feedback); } catch { return null; } })() : null,
        submitted_at     : s.submitted_at,
      })),
      navigation: { prev: prevLesson[0] ?? null, next: nextLesson[0] ?? null },
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 3. Mark theory viewed + cộng thời gian
  // ══════════════════════════════════════════════════════════════════════
  async markTheoryViewed(lessonId: number, dto: MarkViewedDto) {
    const timeMin = dto.time_spent_min ?? 0;

    await this.ds.query(
      `INSERT INTO user_lesson_progress (user_id, lesson_id, theory_viewed, time_spent_min)
       VALUES (?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE
         theory_viewed  = 1,
         time_spent_min = time_spent_min + VALUES(time_spent_min),
         last_accessed  = CURRENT_TIMESTAMP`,
      [dto.user_id, lessonId, timeMin],
    );

    const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId } });
    if (lesson) {
      await this.ds.query(
        `UPDATE user_course_progress
         SET current_lesson_id=?, current_section_id=?,
             total_time_minutes = total_time_minutes + ?,
             last_accessed=CURRENT_TIMESTAMP
         WHERE user_id=? AND course_id=(
           SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1
         )`,
        [lessonId, lesson.section_id, timeMin, dto.user_id, lesson.section_id],
      );
    }
    return { viewed: true, lesson_id: lessonId };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 4. Run code
  // ══════════════════════════════════════════════════════════════════════
  async runCode(dto: RunCodeDto, authToken?: string) {
    const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id, is_active: 1 } });
    if (!exercise) throw new NotFoundException('Exercise không tồn tại');
    try {
      const { data } = await firstValueFrom(
        this.http.post(`${JUDGE_BASE}/api/compile`, {
          code: dto.code, language: dto.language || exercise.language_code, input: dto.input ?? '',
        }, { headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) } }),
      );
      return data;
    } catch (err) {
      this.logger.warn(`[run] Judge error: ${err.message}`);
      return { success: false, error: 'Compiler service không phản hồi', output: '' };
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // 5. Submit exercise (proxy → judge)
  // ══════════════════════════════════════════════════════════════════════
  async submitExercise(dto: SubmitExerciseDto, authToken?: string) {
    const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id, is_active: 1 } });
    if (!exercise) throw new NotFoundException('Exercise không tồn tại');
    try {
      const { data } = await firstValueFrom(
        this.http.post(`${JUDGE_BASE}/api/submit`, {
          exercise_id: dto.exercise_id, submitted_code: dto.submitted_code,
          language: dto.language || exercise.language_code, user_id: dto.user_id,
        }, {
          headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) },
          timeout: 60_000,
        }),
      );
      return data;
    } catch (err) {
      this.logger.warn(`[submit] Judge error: ${err.message}`);
      throw new BadRequestException('Compiler service không phản hồi. Thử lại sau.');
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // 6. Mark exercise completed — callback từ judge
  //    LƯU KỂ CẢ FAIL để có lịch sử đầy đủ
  // ══════════════════════════════════════════════════════════════════════
  async markExerciseCompleted(dto: MarkExerciseCompletedDto) {
    const exercise = await this.exerciseRepo.findOne({ where: { exercise_id: dto.exercise_id } });
    if (!exercise) throw new NotFoundException('Exercise không tồn tại');

    const status = dto.pass_percentage >= 70 ? 'accepted' : 'wrong_answer';
    const score  = dto.pass_percentage;
    let savedSubmissionId: number;

    await this.ds.transaction(async (em: EntityManager) => {
      // ① Lưu submission (kể cả fail)
      const sub = em.create(CodeSubmission, {
        user_id          : dto.user_id,
        exercise_id      : dto.exercise_id,
        submitted_code   : dto.submitted_code,
        language         : dto.language,
        submission_type  : 'submit',
        status, score,
        execution_time_ms: dto.execution_time_ms ?? null,
        memory_used_mb   : dto.memory_used_mb ?? null,
        test_cases_passed: dto.test_cases_passed,
        total_test_cases : dto.total_test_cases,
        ai_feedback      : dto.ai_feedback ? JSON.stringify(dto.ai_feedback) : null,
      });
      const saved = await em.save(sub);
      savedSubmissionId = saved.submission_id;

      // ② XP chỉ lần đầu accepted
      if (status === 'accepted') {
        const [{ prev }] = await em.query<any[]>(
          `SELECT COUNT(*) AS prev FROM code_submissions
           WHERE user_id=? AND exercise_id=? AND status='accepted' AND submission_id!=?`,
          [dto.user_id, dto.exercise_id, saved.submission_id],
        );
        if (Number(prev) === 0) {
          const xp = exercise.xp_reward ?? 10;
          await em.query(`UPDATE users SET total_xp=total_xp+? WHERE user_id=?`, [xp, dto.user_id]);
          await em.query(
            `INSERT INTO user_xp_log (user_id,xp_amount,source,ref_id) VALUES (?,?,'exercise',?)`,
            [dto.user_id, xp, saved.submission_id],
          );
        }
      }
      // ③ user_lesson_progress: đảm bảo row tồn tại (sẽ update đầy đủ SAU transaction)
      if (exercise.lesson_id) {
        await em.query(
          `INSERT INTO user_lesson_progress (user_id, lesson_id, theory_viewed, time_spent_min)
           VALUES (?, ?, 1, 0)
           ON DUPLICATE KEY UPDATE last_accessed = CURRENT_TIMESTAMP`,
          [dto.user_id, exercise.lesson_id],
        );
      }
    });

    // ③b Cập nhật is_completed NGOÀI transaction — đọc được submission vừa commit
    if (status === 'accepted' && exercise.lesson_id) {
      const [{ total }] = await this.ds.query<any[]>(
        `SELECT COUNT(*) AS total FROM exercises WHERE lesson_id=? AND is_active=1`,
        [exercise.lesson_id],
      );
      const [{ done }] = await this.ds.query<any[]>(
        `SELECT COUNT(DISTINCT cs.exercise_id) AS done
         FROM code_submissions cs
         JOIN exercises e ON e.exercise_id = cs.exercise_id
         WHERE cs.user_id=? AND e.lesson_id=? AND cs.status='accepted'`,
        [dto.user_id, exercise.lesson_id],
      );
      const allDone = Number(done) >= Number(total);
      this.logger.log(
        `[lesson-progress] lessonId=${exercise.lesson_id} done=${done}/${total} allDone=${allDone}`,
      );
      await this.ds.query(
        `UPDATE user_lesson_progress
         SET is_completed = ?,
             completed_at = IF(? = 1 AND completed_at IS NULL, NOW(), completed_at),
             last_accessed = CURRENT_TIMESTAMP
         WHERE user_id=? AND lesson_id=?`,
        [allDone ? 1 : 0, allDone ? 1 : 0, dto.user_id, exercise.lesson_id],
      );
    }

    // ④ Cập nhật section + course progress
    if (exercise.section_id) await this._updateSectionProgress(dto.user_id, exercise.section_id);

    // ⑤ Section complete trigger (sync — cần kết quả cho WOW moment)
    let roadmapUpdate: any = null;
    if (exercise.section_id) {
      roadmapUpdate = await this._checkAndTriggerSectionComplete(dto.user_id, exercise.section_id);
    }
    if (status === 'accepted') await this._updateStreak(dto.user_id);

    // ⑥ Lấy next recommendation (async-safe — không throw nếu lỗi)
    let nextRecommendation: any = null;
    try {
      const [rec] = await this.ds.query<any[]>(
        `SELECT rec_id, rec_type, target_type, target_id, reason, priority
         FROM learning_recommendations
         WHERE user_id=? AND is_dismissed=0 AND is_acted_on=0
           AND (expires_at IS NULL OR expires_at > NOW())
         ORDER BY priority DESC LIMIT 1`,
        [dto.user_id],
      );
      nextRecommendation = rec ?? null;
    } catch {}

    this.logger.log(`[mark-completed] user=${dto.user_id} ex=${dto.exercise_id} status=${status}`);

    return {
      status, score,
      xp_earned         : status === 'accepted' ? (exercise.xp_reward ?? 10) : 0,
      submission_id     : savedSubmissionId!,
      lesson_progress   : await this._getLessonProgressSummary(dto.user_id, exercise.lesson_id),
      // ← WOW moment data cho frontend
      roadmap_update    : roadmapUpdate,
      next_recommendation: nextRecommendation,
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 7. Complete lesson thủ công + tính thời gian thực
  // ══════════════════════════════════════════════════════════════════════
  async completeLesson(lessonId: number, dto: CompleteLessonDto) {
    const lesson = await this.lessonRepo.findOne({ where: { lesson_id: lessonId } });
    if (!lesson) throw new NotFoundException('Bài học không tồn tại');

    const timeMin = dto.time_spent_min ?? 0;

    await this.ds.query(
      `INSERT INTO user_lesson_progress (user_id,lesson_id,theory_viewed,is_completed,completed_at,time_spent_min)
       VALUES (?,?,1,1,NOW(),?)
       ON DUPLICATE KEY UPDATE
         theory_viewed=1, is_completed=1,
         completed_at=IF(completed_at IS NULL,NOW(),completed_at),
         time_spent_min=time_spent_min+VALUES(time_spent_min),
         last_accessed=CURRENT_TIMESTAMP`,
      [dto.user_id, lessonId, timeMin],
    );

    // XP chỉ lần đầu
    const [{ already }] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS already FROM user_xp_log WHERE user_id=? AND source='lesson' AND ref_id=?`,
      [dto.user_id, lessonId],
    );
    if (Number(already) === 0) {
      const xp = lesson.xp_reward ?? 10;
      await this.ds.query(`UPDATE users SET total_xp=total_xp+? WHERE user_id=?`, [xp, dto.user_id]);
      await this.ds.query(
        `INSERT INTO user_xp_log (user_id,xp_amount,source,ref_id) VALUES (?,?,'lesson',?)`,
        [dto.user_id, xp, lessonId],
      );
    }

    // Cập nhật tổng thời gian
    const [courseRow] = await this.ds.query<any[]>(
      `SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`,
      [lesson.section_id],
    );
    if (courseRow) {
      await this.ds.query(
        `UPDATE user_course_progress
         SET total_time_minutes=total_time_minutes+?, last_accessed=CURRENT_TIMESTAMP
         WHERE user_id=? AND course_id=?`,
        [timeMin, dto.user_id, courseRow.course_id],
      );
    }

    await this._updateSectionProgress(dto.user_id, lesson.section_id);
    await this._checkAndTriggerSectionComplete(dto.user_id, lesson.section_id);
    await this._updateStreak(dto.user_id);

    return { completed: true, lesson_id: lessonId, xp_earned: lesson.xp_reward ?? 10 };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 8. Lịch sử submit của 1 exercise
  //    GET /lesson/exercise/:exerciseId/history?userId=x
  // ══════════════════════════════════════════════════════════════════════
  async getExerciseHistory(exerciseId: number, userId: number) {
    const history = await this.ds.query<any[]>(
      `SELECT submission_id, status, score, test_cases_passed, total_test_cases,
              execution_time_ms, memory_used_mb, language, ai_feedback, submitted_at
       FROM code_submissions
       WHERE user_id=? AND exercise_id=? AND submission_type='submit'
       ORDER BY submitted_at DESC LIMIT 20`,
      [userId, exerciseId],
    );

    const [stats] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS total_attempts,
              SUM(CASE WHEN status='accepted' THEN 1 ELSE 0 END) AS total_accepted,
              MAX(score) AS best_score,
              MIN(CASE WHEN status='accepted' THEN execution_time_ms END) AS best_time_ms
       FROM code_submissions
       WHERE user_id=? AND exercise_id=? AND submission_type='submit'`,
      [userId, exerciseId],
    );

    return {
      exercise_id: exerciseId,
      stats: {
        total_attempts: Number(stats?.total_attempts ?? 0),
        total_accepted: Number(stats?.total_accepted ?? 0),
        best_score    : stats?.best_score ?? 0,
        best_time_ms  : stats?.best_time_ms ?? null,
      },
      history: history.map(s => ({
        submission_id    : s.submission_id,
        status           : s.status,
        score            : s.score,
        test_cases_passed: s.test_cases_passed,
        total_test_cases : s.total_test_cases,
        execution_time_ms: s.execution_time_ms,
        memory_used_mb   : s.memory_used_mb,
        language         : s.language,
        ai_feedback      : s.ai_feedback ? (() => { try { return JSON.parse(s.ai_feedback); } catch { return null; } })() : null,
        submitted_at     : s.submitted_at,
      })),
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 9. Dashboard "Today"
  // ══════════════════════════════════════════════════════════════════════
  async getDashboard(courseId: number, userId: number) {
    const [courseProgress] = await this.ds.query<any[]>(
      `SELECT * FROM user_course_progress WHERE user_id=? AND course_id=?`,
      [userId, courseId],
    );

    let nextRecommended: any = null;
    try {
      const { data } = await firstValueFrom(
        this.http.get(`${NESTJS_BASE}/learning-path/${courseId}/next?userId=${userId}`),
      );
      nextRecommended = data.next_recommended ?? null;
    } catch {}

    const [streakRow] = await this.ds.query<any[]>(
      `SELECT current_streak, updated_at FROM user_streaks WHERE user_id=? LIMIT 1`,
      [userId],
    );

    const urgentSections = await this.ds.query<any[]>(
      `SELECT ur.section_id, cs.section_name, ur.current_status, ur.mastery_score
       FROM user_roadmap ur JOIN course_sections cs ON cs.section_id=ur.section_id
       WHERE ur.user_id=? AND ur.course_id=? AND ur.current_status IN ('weak','needs_review')
       ORDER BY FIELD(ur.current_status,'weak','needs_review'), ur.priority_order LIMIT 5`,
      [userId, courseId],
    );

    const recentLesson = courseProgress?.current_lesson_id
      ? await this.lessonRepo.findOne({ where: { lesson_id: courseProgress.current_lesson_id } })
      : null;

    const [xpToday] = await this.ds.query<any[]>(
      `SELECT COALESCE(SUM(xp_amount),0) AS xp_today FROM user_xp_log
       WHERE user_id=? AND DATE(earned_at)=CURDATE()`,
      [userId],
    );

    // Thời gian học 7 ngày gần nhất
    const dailyTime = await this.ds.query<any[]>(
      `SELECT DATE(ulp.last_accessed) AS study_date, SUM(ulp.time_spent_min) AS minutes
       FROM user_lesson_progress ulp
       JOIN lessons l ON l.lesson_id=ulp.lesson_id
       JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE ulp.user_id=? AND cs.course_id=?
         AND ulp.last_accessed >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(ulp.last_accessed)
       ORDER BY study_date DESC`,
      [userId, courseId],
    );

    return {
      user_id: userId, course_id: courseId,
      today: {
        next_recommended: nextRecommended,
        resume_lesson   : recentLesson ? { lesson_id: recentLesson.lesson_id, lesson_title: recentLesson.lesson_title } : null,
        xp_today: Number(xpToday?.xp_today ?? 0),
      },
      progress: {
        completion_pct     : Number(courseProgress?.completion_pct ?? 0),
        lessons_completed  : courseProgress?.lessons_completed ?? 0,
        exercises_completed: courseProgress?.exercises_completed ?? 0,
        total_time_minutes : courseProgress?.total_time_minutes ?? 0,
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

  // ══════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ══════════════════════════════════════════════════════════════════════

  private async _updateSectionProgress(userId: number, sectionId: number) {
    const [{ tl }] = await this.ds.query<any[]>(`SELECT COUNT(*) AS tl FROM lessons WHERE section_id=? AND is_active=1`, [sectionId]);
    const [{ dl }] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS dl FROM user_lesson_progress ulp JOIN lessons l ON l.lesson_id=ulp.lesson_id
       WHERE ulp.user_id=? AND l.section_id=? AND ulp.is_completed=1`,
      [userId, sectionId],
    );
    const [{ te }] = await this.ds.query<any[]>(`SELECT COUNT(*) AS te FROM exercises WHERE section_id=? AND is_active=1`, [sectionId]);
    const [{ de }] = await this.ds.query<any[]>(
      `SELECT COUNT(DISTINCT cs.exercise_id) AS de FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.status='accepted'`,
      [userId, sectionId],
    );
    const [{ best }] = await this.ds.query<any[]>(
      `SELECT MAX(cs.score) AS best FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.submission_type='submit'`,
      [userId, sectionId],
    );

    const pct  = Number(tl) > 0 ? Math.round((Number(dl) / Number(tl)) * 100) : 0;
    const done = pct >= 100;

    await this.ds.query(
      `INSERT INTO user_section_progress (user_id,section_id,completion_pct,exercises_done,total_exercises,best_score,is_completed,completed_at)
       VALUES (?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         completion_pct=VALUES(completion_pct), exercises_done=VALUES(exercises_done),
         total_exercises=VALUES(total_exercises), best_score=GREATEST(COALESCE(best_score,0),VALUES(best_score)),
         is_completed=VALUES(is_completed),
         completed_at=IF(VALUES(is_completed)=1 AND completed_at IS NULL,VALUES(completed_at),completed_at),
         last_accessed=CURRENT_TIMESTAMP`,
      [userId, sectionId, pct, Number(de), Number(te), best ?? 0, done ? 1 : 0, done ? new Date() : null],
    );

    const [cr] = await this.ds.query<any[]>(`SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`, [sectionId]);
    if (cr) await this._updateCourseProgress(userId, cr.course_id);
  }

  private async _updateCourseProgress(userId: number, courseId: number) {
    const [{ total_l }] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS total_l FROM lessons l JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE cs.course_id=? AND l.is_active=1`,
      [courseId],
    );
    const [{ done_l }] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS done_l FROM user_lesson_progress ulp
       JOIN lessons l ON l.lesson_id=ulp.lesson_id JOIN course_sections cs ON cs.section_id=l.section_id
       WHERE ulp.user_id=? AND cs.course_id=? AND ulp.is_completed=1`,
      [userId, courseId],
    );
    const [{ done_ex }] = await this.ds.query<any[]>(
      `SELECT COUNT(DISTINCT cs.exercise_id) AS done_ex FROM code_submissions cs
       JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.course_id=? AND cs.status='accepted'`,
      [userId, courseId],
    );
    const pct = Number(total_l) > 0 ? Math.round((Number(done_l) / Number(total_l)) * 100) : 0;
    await this.ds.query(
      `INSERT INTO user_course_progress (user_id,course_id,completion_pct,lessons_completed,exercises_completed)
       VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         completion_pct=VALUES(completion_pct), lessons_completed=VALUES(lessons_completed),
         exercises_completed=VALUES(exercises_completed), last_accessed=CURRENT_TIMESTAMP`,
      [userId, courseId, pct, Number(done_l), Number(done_ex)],
    );
  }

  private async _checkAndTriggerSectionComplete(userId: number, sectionId: number): Promise<any> {
    const [{ total }] = await this.ds.query<any[]>(`SELECT COUNT(*) AS total FROM lessons WHERE section_id=? AND is_active=1`, [sectionId]);
    if (Number(total) === 0) return null;
    const [{ done }] = await this.ds.query<any[]>(
      `SELECT COUNT(*) AS done FROM user_lesson_progress ulp JOIN lessons l ON l.lesson_id=ulp.lesson_id
       WHERE ulp.user_id=? AND l.section_id=? AND ulp.is_completed=1`,
      [userId, sectionId],
    );
    if (Number(done) < Number(total)) return null;

    const [sr] = await this.ds.query<any[]>(`SELECT course_id FROM course_sections WHERE section_id=? LIMIT 1`, [sectionId]);
    if (!sr) return null;
    const [{ avg }] = await this.ds.query<any[]>(
      `SELECT ROUND(AVG(cs.score)) AS avg FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.section_id=? AND cs.submission_type='submit'`,
      [userId, sectionId],
    );
    try {
      const { data } = await firstValueFrom(
        this.http.post(`${NESTJS_BASE}/learning-path/${sr.course_id}/update-roadmap`,
          { user_id: userId, trigger: 'section_complete', section_id: sectionId, section_score: Number(avg ?? 0) },
          { headers: { 'Content-Type': 'application/json' } },
        ),
      );
      this.logger.log(`[section-complete] ✅ section=${sectionId}`);
      return data; // trả về kết quả để hiện WOW moment
    } catch (err) {
      this.logger.warn(`[section-complete] failed: ${err.message}`);
      return null;
    }
  }

  private async _getLessonProgressSummary(userId: number, lessonId: number | null) {
    if (!lessonId) return null;
    const [{ total }] = await this.ds.query<any[]>(`SELECT COUNT(*) AS total FROM exercises WHERE lesson_id=? AND is_active=1`, [lessonId]);
    const [{ done }]  = await this.ds.query<any[]>(
      `SELECT COUNT(DISTINCT cs.exercise_id) AS done FROM code_submissions cs JOIN exercises e ON e.exercise_id=cs.exercise_id
       WHERE cs.user_id=? AND e.lesson_id=? AND cs.status='accepted'`,
      [userId, lessonId],
    );
    return { completed_exercises: Number(done), total_exercises: Number(total), all_done: Number(done) >= Number(total) };
  }

  private async _updateStreak(userId: number) {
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
}