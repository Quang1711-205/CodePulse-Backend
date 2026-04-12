import {
  Injectable, Logger, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';

import { Assessment }       from './entities/assessment.entity';
import { AssessmentResult, RoadmapUpdateItem, TopicBreakdownItem }
                            from './entities/assessment-result.entity';
import { RoadmapUpdateLog } from './entities/roadmap-update-log.entity';
import { UserRoadmap }      from '../onboarding/entities/user-roadmap.entity';
import { CourseSection }    from '../course_premium/entities/course-section.entity';
import { Course }           from '../course_premium/entities/course.entity';

import { CodeJudgeService, JudgeVerdict } from './code-judge.service';
import { SubmitPlacementDto, SkipPlacementDto } from './dto/placement.dto';

// ── Thresholds quyết định status roadmap ─────────────────────────────────────
const SCORE_STRONG       = 80; // >= 80 → strong       (xanh - có thể bỏ qua)
const SCORE_NEEDS_REVIEW = 65; // 65-79 → needs_review (cam)
const SCORE_NORMAL       = 50; // 50-64 → normal       (xám)
//                             // <  50 → weak         (đỏ - cần học lại)

@Injectable()
export class PlacementService {
  private readonly logger = new Logger(PlacementService.name);

  constructor(
    @InjectRepository(Assessment, 'premium')
    private readonly assessRepo: Repository<Assessment>,

    @InjectRepository(AssessmentResult, 'premium')
    private readonly resultRepo: Repository<AssessmentResult>,

    @InjectRepository(RoadmapUpdateLog, 'premium')
    private readonly logRepo: Repository<RoadmapUpdateLog>,

    @InjectRepository(UserRoadmap, 'premium')
    private readonly roadmapRepo: Repository<UserRoadmap>,

    @InjectRepository(CourseSection, 'premium')
    private readonly sectionRepo: Repository<CourseSection>,

    @InjectRepository(Course, 'premium')
    private readonly courseRepo: Repository<Course>,

    @InjectDataSource('premium')
    private readonly ds: DataSource,

    // ✅ Inject real judge service
    private readonly judgeService: CodeJudgeService,
  ) {}

  // ══════════════════════════════════════════════════════════════════════
  // 1. Lấy đề placement test + danh sách exercises
  //    GET /placement/:courseId?userId=x
  // ══════════════════════════════════════════════════════════════════════
  async getPlacementTest(courseId: number, userId: number) {
    const assessment = await this.assessRepo.findOne({
      where    : { course_id: courseId, assessment_type: 'placement', is_active: 1 },
      relations: ['course'],
    });
    if (!assessment) {
      throw new NotFoundException(`Chưa có placement test cho course_id=${courseId}`);
    }

    const prevResult = await this.resultRepo.findOne({
      where: { user_id: userId, assessment_id: assessment.assessment_id },
      order: { submitted_at: 'DESC' },
    });

    // placement.service.ts — thay query trong getPlacementTest()
    const exercises = await this.ds.query<any[]>(`
      SELECT
        e.exercise_id, e.title, e.description, e.difficulty, e.topic_tag,
        e.initial_code, e.time_limit_sec, e.memory_limit_mb, e.language_code,
        cs.section_id, cs.section_name, cs.display_order AS section_order
      FROM exercises e
      LEFT JOIN course_sections cs ON cs.section_id = e.section_id
      WHERE e.course_id     = ?
        AND e.is_active     = 1
        AND e.exercise_type = 'assessment'   -- ← chỉ lấy assessment
      ORDER BY cs.display_order ASC, e.display_order ASC
    `, [courseId]);

    if (!exercises.length) {
      throw new NotFoundException('Khóa học này chưa có bài tập nào. Vui lòng liên hệ admin.');
    }

    const exerciseIds = exercises.map((ex) => ex.exercise_id);
    let sampleCases: any[] = [];
    if (exerciseIds.length > 0) {
      sampleCases = await this.ds.query<any[]>(`
        SELECT exercise_id, input, expected_output, display_order
        FROM test_cases
        WHERE exercise_id IN (${exerciseIds.map(() => '?').join(',')}) AND is_sample = 1
        ORDER BY exercise_id, display_order
      `, exerciseIds);
    }

    const sampleMap = new Map<number, any[]>();
    for (const tc of sampleCases) {
      if (!sampleMap.has(tc.exercise_id)) sampleMap.set(tc.exercise_id, []);
      sampleMap.get(tc.exercise_id)!.push({ input: tc.input, expected_output: tc.expected_output });
    }

    const judgeAlive = await this.judgeService.healthCheck();

    return {
      assessment_id  : assessment.assessment_id,
      title          : assessment.title,
      course_id      : courseId,
      course_name    : assessment.course?.course_name,
      time_limit_min : assessment.time_limit_min,
      passing_score  : assessment.passing_score,
      xp_reward      : assessment.xp_reward,
      judge_status   : judgeAlive ? 'online' : 'degraded',
      has_prev_result: !!prevResult,
      prev_score     : prevResult?.score ?? null,
      instructions   : [
        'Làm bài để hệ thống xác định chính xác trình độ của bạn.',
        'Mỗi câu bao phủ 1 chủ đề — đừng lo nếu không biết, cứ để trống.',
        `Thời gian tối đa: ${assessment.time_limit_min} phút.`,
        `Điểm đạt: ${assessment.passing_score}/100.`,
      ],
      total_exercises: exercises.length,
      exercises      : exercises.map((ex) => ({
        exercise_id    : ex.exercise_id,
        title          : ex.title,
        description    : ex.description,
        difficulty     : ex.difficulty,
        topic_tag      : ex.topic_tag,
        initial_code   : ex.initial_code,
        sample_cases   : sampleMap.get(ex.exercise_id) ?? [],
        time_limit_sec : ex.time_limit_sec,
        memory_limit_mb: ex.memory_limit_mb,
        language_code  : ex.language_code,
        section_name   : ex.section_name,
      })),
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 2. Submit placement test
  //    POST /placement/:courseId/submit
  //
  //    Flow:
  //    ① Validate assessment + exercises
  //    ② Gọi Express CodeJudge /api/submit song song cho từng exercise
  //    ③ Map kết quả judge → topic_breakdown
  //    ④ Tính overall score → quyết định roadmap updates
  //    ⑤ Lưu assessment_results + roadmap + log trong 1 transaction
  //    ⑥ Trả kết quả chi tiết
  // ══════════════════════════════════════════════════════════════════════
  async submitPlacement(
    courseId : number,
    dto      : SubmitPlacementDto,
    authToken?: string,
  ) {
    // ① Validate
    const assessment = await this.assessRepo.findOne({
      where: { assessment_id: dto.assessment_id, course_id: courseId, is_active: 1 },
    });
    if (!assessment) throw new NotFoundException('Assessment không tồn tại');

    const exerciseIds = dto.answers.map((a) => a.exercise_id);
    if (!exerciseIds.length) throw new BadRequestException('Không có câu trả lời nào');

    const exercises = await this.ds.query<any[]>(`
      SELECT e.exercise_id, e.topic_tag, e.section_id,
             e.max_score, e.language_code, e.time_limit_sec, e.memory_limit_mb
      FROM exercises e
      WHERE e.exercise_id IN (${exerciseIds.map(() => '?').join(',')})
        AND e.course_id = ? AND e.exercise_type = 'assessment' AND e.is_active = 1
    `, [...exerciseIds, courseId]);

    if (!exercises.length) {
      throw new BadRequestException('Không tìm thấy exercises hợp lệ');
    }
    const exMap = new Map<number, any>(exercises.map((e) => [e.exercise_id, e]));

    // ② Gọi Express judge song song — dùng Promise.allSettled để không fail nếu 1 cái lỗi
    this.logger.log(
      `[placement] Judging ${dto.answers.length} exercises ` +
      `| userId=${dto.user_id} courseId=${courseId}`,
    );

    const judgeResults = await Promise.allSettled(
      dto.answers.map((ans) => {
        const ex       = exMap.get(ans.exercise_id);
        const language = ex?.language_code ?? 'java';

        return this.judgeService
          .judgeExercise(ans.exercise_id, ans.submitted_code, language, dto.user_id, authToken)
          .then((verdict) => ({ exercise_id: ans.exercise_id, verdict, skipped: false }))
          .catch((err) => {
            this.logger.warn(
              `[placement] Judge failed exercise_id=${ans.exercise_id}: ${err.message}`,
            );
            // Lỗi judge → coi như bỏ trống, score = 0
            return { exercise_id: ans.exercise_id, verdict: null as JudgeVerdict | null, skipped: true };
          });
      }),
    );

    // ③ Map judge results → ScoredExercise[]
    interface ScoredExercise {
      exercise_id      : number;
      score            : number;   // 0-100 (= pass_percentage từ judge)
      passed           : boolean;  // pass_percentage >= 70
      passed_tests     : number;
      total_tests      : number;
      verdict          : string;
      execution_time_ms: number;
      skipped          : boolean;
      sample_logs      : any[];
    }

    const scoredExercises: ScoredExercise[] = judgeResults.map((r) => {
      if (r.status === 'rejected') {
        // Không nên xảy ra vì đã catch bên trong, nhưng phòng thủ
        return { exercise_id: 0, score: 0, passed: false, passed_tests: 0,
                 total_tests: 0, verdict: 'error', execution_time_ms: 0,
                 skipped: true, sample_logs: [] };
      }
      const { exercise_id, verdict, skipped } = r.value;
      if (skipped || !verdict) {
        return { exercise_id, score: 0, passed: false, passed_tests: 0,
                 total_tests: 0, verdict: 'skipped', execution_time_ms: 0,
                 skipped: true, sample_logs: [] };
      }
      return {
        exercise_id,
        score            : verdict.pass_percentage,
        passed           : verdict.pass_percentage >= 70,
        passed_tests     : verdict.passed_tests,
        total_tests      : verdict.total_tests,
        verdict          : verdict.verdict,
        execution_time_ms: verdict.execution_time_ms,
        skipped          : false,
        // Chỉ giữ sample logs để trả frontend — hidden test không expose
        sample_logs      : verdict.detailed_logs.filter((l) => l.is_sample),
      };
    });

    // ④ Tổng hợp
    const topicBreakdown = this._buildTopicBreakdown(scoredExercises, exMap);
    const topicScores    = Object.values(topicBreakdown).map((t) => t.score);
    const overallScore   = topicScores.length
      ? Math.round(topicScores.reduce((a, b) => a + b, 0) / topicScores.length)
      : 0;
    const overallPassed  = overallScore >= assessment.passing_score ? 1 : 0;
    const maxExecTime    = Math.max(0, ...scoredExercises.map((s) => s.execution_time_ms));
    const totalCorrect   = scoredExercises.filter((s) => s.passed).length;

    // Roadmap updates
    const roadmaps   = await this.roadmapRepo.find({ where: { user_id: dto.user_id, course_id: courseId } });
    const roadmapMap = new Map(roadmaps.map((r) => [r.section_id, r]));
    const sections   = await this.sectionRepo.find({ where: { course_id: courseId, is_active: 1 } });

    const roadmapUpdates : RoadmapUpdateItem[] = [];
    const roadmapChanges : Array<{ roadmap: UserRoadmap; newStatus: string; score: number }> = [];

    for (const section of sections) {
      const topicData = topicBreakdown[section.topic_tag];
      if (!topicData) continue;

      const roadmap = roadmapMap.get(section.section_id);
      if (!roadmap || roadmap.is_locked) continue;

      const topicScore = topicData.score;
      const newStatus  = this._scoreToStatus(topicScore);
      const oldStatus  = roadmap.current_status;
      if (newStatus === oldStatus) continue;

      roadmapUpdates.push({ section_id: section.section_id, old_status: oldStatus, new_status: newStatus,
                            reason: `Placement: ${topicScore}/100 (${section.topic_tag})` });
      roadmapChanges.push({ roadmap, newStatus, score: topicScore });
    }

    // ⑤ Lưu transaction
    let savedResult!: AssessmentResult;

    await this.ds.transaction(async (em: EntityManager) => {
      const result = em.create(AssessmentResult, {
        user_id        : dto.user_id,
        assessment_id  : dto.assessment_id,
        score          : overallScore,
        total_questions: exercises.length,
        correct_answers: totalCorrect,
        time_spent_sec : dto.total_time_sec ?? (maxExecTime > 0 ? Math.round(maxExecTime / 1000) : null),
        passed         : overallPassed,
        topic_breakdown: topicBreakdown,
        roadmap_updates: roadmapUpdates,
        ai_feedback    : this._buildAiFeedback(topicBreakdown, overallScore, overallPassed === 1),
        xp_earned      : overallPassed ? assessment.xp_reward : Math.round(assessment.xp_reward * 0.3),
      });
      savedResult = await em.save(result);

      for (const { roadmap, newStatus, score } of roadmapChanges) {
        const history: any[] = roadmap.score_history ?? [];
        history.push({ date: new Date().toISOString().slice(0, 10), score, source: 'placement' });

        await em.update(UserRoadmap, roadmap.roadmap_id, {
          current_status      : newStatus as any,
          last_score          : score,
          mastery_score       : score,
          attempt_count       : (roadmap.attempt_count ?? 0) + 1,
          score_history       : history,
          last_updated_reason : 'assessment' as const,
        });

        await em.insert(RoadmapUpdateLog, {
          user_id        : dto.user_id,
          section_id     : roadmap.section_id,
          old_status     : roadmap.current_status,
          new_status     : newStatus,
          trigger_type   : 'placement',
          trigger_ref_id : savedResult.result_id,
          score_at_change: score,
          reason_note    : `Placement test score ${score}/100`,
        });
      }

      await em.query(
        `INSERT INTO user_xp_log (user_id, xp_amount, source, ref_id) VALUES (?, ?, 'assessment', ?)`,
        [dto.user_id, result.xp_earned, savedResult.result_id],
      );
    });

    this.logger.log(
      `[placement] DONE userId=${dto.user_id} courseId=${courseId} ` +
      `score=${overallScore} passed=${overallPassed} roadmapUpdates=${roadmapUpdates.length}`,
    );

    // ⑥ Response — bao gồm per-exercise judge detail
    return {
      ...this._buildResultResponse(savedResult, topicBreakdown, roadmapUpdates,
                                   overallScore, overallPassed === 1, assessment),
      exercise_results: scoredExercises.map((s) => ({
        exercise_id      : s.exercise_id,
        topic_tag        : exMap.get(s.exercise_id)?.topic_tag,
        score            : s.score,
        passed           : s.passed,
        verdict          : s.verdict,
        passed_tests     : s.passed_tests,
        total_tests      : s.total_tests,
        execution_time_ms: s.execution_time_ms,
        skipped          : s.skipped,
        sample_logs      : s.sample_logs,
      })),
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 3. Bỏ qua placement test
  //    POST /placement/:courseId/skip
  // ══════════════════════════════════════════════════════════════════════
  async skipPlacement(courseId: number, dto: SkipPlacementDto) {
    const count = await this.roadmapRepo.count({
      where: { user_id: dto.user_id, course_id: courseId },
    });
    if (!count) throw new NotFoundException('Chưa có lộ trình. Vui lòng hoàn thành onboarding quiz trước.');

    // Lưu flag placement_skipped vào answers_json
    await this.ds.query(`
      UPDATE user_onboarding_answers
      SET answers_json = JSON_SET(
        answers_json,
        '$.placement_skipped',    true,
        '$.placement_skipped_at', ?
      )
      WHERE user_id  = ?
        AND course_id = ?
      ORDER BY version DESC
      LIMIT 1
    `, [new Date().toISOString(), dto.user_id, courseId]);

    this.logger.log(`[placement] SKIPPED userId=${dto.user_id} courseId=${courseId}`);

    return {
      skipped   : true,
      message   : 'Bạn đã bỏ qua placement test. Lộ trình tạm từ onboarding quiz sẽ được giữ nguyên.',
      note      : 'Bạn có thể làm placement test bất cứ lúc nào trong "Cài đặt lộ trình".',
      next_steps: {
        start_learning: `/learn/${courseId}`,
        do_test_later : `/assessment/placement/${courseId}`,
      },
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // 4. Xem lại kết quả
  //    GET /placement/:courseId/result?userId=x&resultId=y
  // ══════════════════════════════════════════════════════════════════════
  async getResult(courseId: number, userId: number, resultId?: number) {
    const assessment = await this.assessRepo.findOne({ where: { course_id: courseId, assessment_type: 'placement' } });
    if (!assessment) throw new NotFoundException('Assessment không tồn tại');

    const where: any = { user_id: userId, assessment_id: assessment.assessment_id };
    if (resultId) where.result_id = resultId;

    const result = await this.resultRepo.findOne({ where, order: { submitted_at: 'DESC' } });
    if (!result) throw new NotFoundException('Chưa có kết quả placement test');

    const roadmaps = await this.roadmapRepo.find({
      where: { user_id: userId, course_id: courseId }, relations: ['section'], order: { priority_order: 'ASC' },
    });

    return this._buildResultResponse(result, result.topic_breakdown ?? {}, result.roadmap_updates ?? [],
                                     result.score, result.passed === 1, assessment, roadmaps);
  }

  // ══════════════════════════════════════════════════════════════════════
  // 5. Lịch sử làm bài
  //    GET /placement/:courseId/history?userId=x
  // ══════════════════════════════════════════════════════════════════════
  async getHistory(courseId: number, userId: number) {
    const assessment = await this.assessRepo.findOne({ where: { course_id: courseId, assessment_type: 'placement' } });
    if (!assessment) throw new NotFoundException('Assessment không tồn tại');

    const results = await this.resultRepo.find({
      where: { user_id: userId, assessment_id: assessment.assessment_id },
      order: { submitted_at: 'DESC' },
    });

    return {
      total_attempts: results.length,
      best_score    : results.length ? Math.max(...results.map((r) => r.score)) : null,
      history       : results.map((r) => ({
        result_id: r.result_id, score: r.score, passed: !!r.passed,
        xp_earned: r.xp_earned, submitted_at: r.submitted_at,
      })),
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ══════════════════════════════════════════════════════════════════════

  private _buildTopicBreakdown(
    scored: Array<{ exercise_id: number; score: number; passed: boolean }>,
    exMap : Map<number, any>,
  ): Record<string, TopicBreakdownItem> {
    const breakdown: Record<string, TopicBreakdownItem> = {};

    for (const s of scored) {
      const topic = exMap.get(s.exercise_id)?.topic_tag ?? 'unknown';
      if (!breakdown[topic]) breakdown[topic] = { score: 0, total: 0, correct: 0 };
      breakdown[topic].total++;
      breakdown[topic].score += s.score; // tích lũy để tính trung bình
      if (s.passed) breakdown[topic].correct++;
    }

    // Bình quân score của từng topic
    for (const t of Object.values(breakdown)) {
      t.score = Math.round(t.score / t.total);
    }
    return breakdown;
  }

  private _scoreToStatus(score: number): string {
    if (score >= SCORE_STRONG)       return 'strong';
    if (score >= SCORE_NEEDS_REVIEW) return 'needs_review';
    if (score >= SCORE_NORMAL)       return 'normal';
    return 'weak';
  }

  private _buildAiFeedback(
    breakdown: Record<string, TopicBreakdownItem>,
    overall  : number,
    passed   : boolean,
  ): string {
    const weak   = Object.entries(breakdown).filter(([, v]) => v.score <  SCORE_NORMAL).map(([k]) => k);
    const review = Object.entries(breakdown).filter(([, v]) => v.score >= SCORE_NORMAL && v.score < SCORE_NEEDS_REVIEW).map(([k]) => k);
    const strong = Object.entries(breakdown).filter(([, v]) => v.score >= SCORE_STRONG).map(([k]) => k);

    const lines = [
      passed
        ? `✅ Bạn đạt ${overall}/100 — lộ trình đã được tối ưu theo kết quả thực tế.`
        : `📝 Bạn đạt ${overall}/100 — hãy tập trung vào các chủ đề còn yếu.`,
    ];
    if (strong.length) lines.push(`🟢 Nắm vững: ${strong.join(', ')}.`);
    if (review.length) lines.push(`🟡 Nên ôn thêm: ${review.join(', ')}.`);
    if (weak.length)   lines.push(`🔴 Cần học lại: ${weak.join(', ')}.`);
    lines.push('💡 Lộ trình đã được cập nhật tự động dựa trên kết quả bài test.');
    return lines.join('\n');
  }

  private _buildResultResponse(
    result    : AssessmentResult,
    breakdown : Record<string, TopicBreakdownItem>,
    updates   : RoadmapUpdateItem[],
    score     : number,
    passed    : boolean,
    assessment: Assessment,
    roadmaps? : UserRoadmap[],
  ) {
    return {
      result_id      : result.result_id,
      score, passed,
      passing_score  : assessment.passing_score,
      xp_earned      : result.xp_earned,
      ai_feedback    : result.ai_feedback,
      submitted_at   : result.submitted_at,
      topic_breakdown: Object.entries(breakdown).map(([topic, data]) => ({
        topic, score: data.score, total_questions: data.total, correct: data.correct,
        status: this._scoreToStatus(data.score),
        badge : this._badge(this._scoreToStatus(data.score)),
      })),
      roadmap_changes: {
        total_updated: updates.length,
        updates: updates.map((u) => ({
          section_id: u.section_id, old_status: u.old_status, new_status: u.new_status,
          reason: u.reason, badge: this._badge(u.new_status),
        })),
      },
      current_roadmap: roadmaps?.map((r) => ({
        section_id    : r.section_id,
        section_name  : (r as any).section?.section_name,
        current_status: r.current_status,
        mastery_score : r.mastery_score,
        badge         : this._badge(r.current_status),
      })),
      next_steps: {
        retake_test   : `/assessment/placement/${assessment.course_id}`,
        start_learning: `/learn/${assessment.course_id}`,
        view_roadmap  : `/onboarding/${assessment.course_id}/roadmap`,
      },
    };
  }

  private _badge(status: string): { color: string; label: string } {
    const map: Record<string, { color: string; label: string }> = {
      strong      : { color: 'green',  label: '✅ Đã thành thạo'  },
      needs_review: { color: 'orange', label: '🔶 Nên xem lại'    },
      normal      : { color: 'gray',   label: '⬜ Cần học'        },
      weak        : { color: 'red',    label: '🔴 Cần học lại'    },
      focus       : { color: 'blue',   label: '🎯 Ưu tiên'       },
      skip        : { color: 'gray',   label: '⬜ Có thể bỏ qua' },
    };
    return map[status] ?? { color: 'gray', label: status };
  }
}