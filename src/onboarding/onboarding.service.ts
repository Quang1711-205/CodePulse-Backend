import {
  Injectable, NotFoundException, Logger, ConflictException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource }             from 'typeorm';

import { OnboardingQuestion }    from './entities/onboarding-question.entity';
import { UserOnboardingAnswer }  from './entities/user-onboarding-answer.entity';
import { UserRoadmap }           from './entities/user-roadmap.entity';
import { Course }                from '../course_premium/entities/course.entity';
// import { CourseSection }         from '../course_premium/entities/course-section.entity';
import { CourseSection } from 'src/course_premium/entities/course-section.entity';
import { SubmitOnboardingDto }   from './dto/onboarding.dto';

@Injectable()
export class OnboardingService {
  private readonly logger = new Logger(OnboardingService.name);

  constructor(
    @InjectRepository(OnboardingQuestion, 'premium')
    private readonly questionRepo: Repository<OnboardingQuestion>,

    @InjectRepository(UserOnboardingAnswer, 'premium')
    private readonly answerRepo: Repository<UserOnboardingAnswer>,

    @InjectRepository(UserRoadmap, 'premium')
    private readonly roadmapRepo: Repository<UserRoadmap>,

    @InjectRepository(Course, 'premium')
    private readonly courseRepo: Repository<Course>,

    @InjectRepository(CourseSection, 'premium')
    private readonly sectionRepo: Repository<CourseSection>,

    @InjectDataSource('premium')
    private readonly premiumDS: DataSource,
  ) {}

  // ════════════════════════════════════════════════════════════
  // 1. Lấy danh sách câu hỏi quiz onboarding
  //    GET /onboarding/:courseId/questions
  // ════════════════════════════════════════════════════════════
  async getQuestions(courseId: number) {
    const questions = await this.questionRepo.find({
      where : { course_id: courseId, is_active: 1 },
      order : { display_order: 'ASC' },
      // options được eager load từ entity
    });

    if (!questions.length) {
        throw new NotFoundException(
            `Khóa học này chưa có câu hỏi onboarding (course_id=${courseId}). Vui lòng liên hệ admin.`
        );
    }

    return questions.map((q) => ({
      question_id  : q.question_id,
      question_text: q.question_text,
      hint_text    : q.hint_text,
      answer_type  : q.answer_type, // "single" | "multi"
      section_id    : q.section_id     ?? null,          // ← THÊM
      question_group: q.question_group ?? 'preference',  // ← THÊM
      display_order : q.display_order,                   // ← THÊM
      options      : q.options
        .sort((a, b) => a.display_order - b.display_order)
        .map((o) => ({
          option_id  : o.option_id,
          option_text: o.option_text,
          emoji      : o.emoji,
          value_key  : o.value_key,
          roadmap_action: o.roadmap_action ?? null,
        })),
    }));
  }

  // ════════════════════════════════════════════════════════════
  // 2. Kiểm tra user đã làm quiz chưa
  //    GET /onboarding/:courseId/status?userId=xxx
  // ════════════════════════════════════════════════════════════
  async getOnboardingStatus(userId: number, courseId: number) {
    const answer = await this.answerRepo.findOne({
      where: { user_id: userId, course_id: courseId },
      order: { version: 'DESC' },
    });

    const roadmapCount = await this.roadmapRepo.count({
      where: { user_id: userId, course_id: courseId },
    });

    return {
      has_completed_quiz: !!answer,
      version           : answer?.version ?? 0,
      completed_at      : answer?.completed_at ?? null,
      has_roadmap       : roadmapCount > 0,
      answers           : answer?.answers_json ?? null,
    };
  }

  // ════════════════════════════════════════════════════════════
  // 3. Submit quiz → tạo roadmap tạm (Level 1)
  //    POST /onboarding/:courseId/submit
  // ════════════════════════════════════════════════════════════
  async submitQuiz(courseId: number, dto: SubmitOnboardingDto) {
    // 3.1 Kiểm tra course tồn tại
    const course = await this.courseRepo.findOne({
      where: { course_id: courseId, is_active: 1 },
    });
    if (!course) throw new NotFoundException('Khóa học không tồn tại');

    // 3.2 Lấy tất cả sections của course
    const sections = await this.sectionRepo.find({
      where: { course_id: courseId, is_active: 1 },
      order: { display_order: 'ASC' },
    });

    // 3.3 Đọc knowledge answers từ dto
    const knowledgeMap = dto.knowledge ?? {};

    // 3.4 Tính version
    const prevAnswer = await this.answerRepo.findOne({
      where: { user_id: dto.user_id, course_id: courseId },
      order: { version: 'DESC' },
    });
    const newVersion = (prevAnswer?.version ?? 0) + 1;

    // 3.5 Tính multiplier theo thời gian
    const hoursMultiplier: Record<string, number> = {
      '30m': 1.5,
      '1h' : 1.2,
      '2h' : 1.0,
      '3h' : 0.75,
    };
    const multiplier = hoursMultiplier[dto.time] ?? 1.0;

    // 3.6 Build roadmap rows — đọc roadmap_action từ knowledge answers
    const roadmapRows = sections.map((section, idx) => {
      const key    = `section_${section.section_id}`;
      const answer = knowledgeMap[key];

      // Lấy roadmap_action từ đáp án user chọn
      // Nếu user không trả lời câu đó → mặc định 'normal'
      let initialStatus: 'focus' | 'normal' | 'skip' =
        (answer?.roadmap_action as 'focus' | 'normal' | 'skip') ?? 'normal';

      const baseHours = Number(section.estimated_hours) || 0;
      const estHours  = initialStatus !== 'skip'
        ? parseFloat((baseHours * multiplier).toFixed(2))
        : null;

      return {
        user_id            : dto.user_id,
        course_id          : courseId,
        section_id         : section.section_id,
        initial_status     : initialStatus,
        current_status     : initialStatus,
        priority_order     : initialStatus === 'focus' ? idx + 1 : 99,
        estimated_hours    : estHours,
        last_updated_reason: 'quiz_onboarding' as const,
      };
    });

    // 3.7 Lưu vào DB trong transaction
    await this.premiumDS.transaction(async (em) => {
      // Lưu answers
      const answerRow = em.create(UserOnboardingAnswer, {
        user_id     : dto.user_id,
        course_id   : courseId,
        answers_json: {
          goal     : dto.goal,
          time     : dto.time,
          style    : dto.style,
          knowledge: dto.knowledge ?? {},  // lưu đầy đủ để sau replay được
        },
        version: newVersion,
      });
      await em.save(answerRow);

      // Upsert roadmap rows (INSERT ... ON DUPLICATE KEY UPDATE)
      // Dùng createQueryBuilder vì TypeORM không có native upsert cho MySQL < 8
      for (const row of roadmapRows) {
        await em
          .createQueryBuilder()
          .insert()
          .into(UserRoadmap)
          .values(row)
          .orUpdate(
            ['initial_status', 'current_status', 'priority_order',
             'estimated_hours', 'last_updated_reason'],
            ['user_id', 'section_id'], // unique constraint
          )
          .execute();
      }
    });

    this.logger.log(
      `[onboarding] userId=${dto.user_id} courseId=${courseId} ` +
      `version=${newVersion} knowledge_sections=${Object.keys(dto.knowledge ?? {}).length}`,
    );

    // 3.8 Trả về roadmap preview ngay
    return this.getRoadmap(dto.user_id, courseId);
  }

  // ════════════════════════════════════════════════════════════
  // 4. Lấy roadmap hiện tại của user
  //    GET /onboarding/:courseId/roadmap?userId=xxx
  // ════════════════════════════════════════════════════════════
  async getRoadmap(userId: number, courseId: number) {
    const roadmaps = await this.roadmapRepo.find({
      where   : { user_id: userId, course_id: courseId },
      relations: ['section'],
      order   : { priority_order: 'ASC' },
    });

    if (!roadmaps.length) {
      throw new NotFoundException('Chưa có lộ trình. Vui lòng hoàn thành quiz trước.');
    }

    // Tách nhóm để frontend render
    const focusSections  = roadmaps.filter((r) => r.current_status === 'focus');
    const normalSections = roadmaps.filter((r) => r.current_status === 'normal');
    const skipSections   = roadmaps.filter((r) => r.current_status === 'skip');

    const totalFocusHours = focusSections.reduce(
      (sum, r) => sum + (Number(r.estimated_hours) || 0), 0,
    );

    return {
      course_id : courseId,
      user_id   : userId,
      summary   : {
        total_sections : roadmaps.length,
        focus_count    : focusSections.length,
        normal_count   : normalSections.length,
        skip_count     : skipSections.length,
        total_focus_hours: parseFloat(totalFocusHours.toFixed(1)),
      },
      sections: roadmaps.map((r) => ({
        roadmap_id     : r.roadmap_id,
        section_id     : r.section_id,
        section_name   : r.section?.section_name,
        topic_tag      : r.section?.topic_tag,
        display_order  : r.section?.display_order,
        initial_status : r.initial_status,
        current_status : r.current_status,
        estimated_hours: r.estimated_hours,
        mastery_score  : r.mastery_score,
        priority_order : r.priority_order,
        is_locked      : !!r.is_locked,
        // UI hints
        badge: this._getStatusBadge(r.current_status),
      })),
    };
  }

  // ════════════════════════════════════════════════════════════
  // 5. Confirm roadmap (user bấm "Xác nhận lộ trình")
  //    POST /onboarding/:courseId/confirm
  //    → chỉ log, không thay đổi data (đã lưu ở step 3)
  //    → trả về link để vào placement test hoặc bắt đầu học
  // ════════════════════════════════════════════════════════════
  async confirmRoadmap(userId: number, courseId: number, skipPlacement: boolean) {
    const count = await this.roadmapRepo.count({
      where: { user_id: userId, course_id: courseId },
    });
    if (!count) throw new NotFoundException('Chưa có lộ trình để xác nhận');

    this.logger.log(
      `[onboarding] userId=${userId} courseId=${courseId} ` +
      `skipPlacement=${skipPlacement}`,
    );

    return {
      confirmed     : true,
      skip_placement: skipPlacement,
      message: skipPlacement
        ? 'Lộ trình đã lưu. Bắt đầu học thôi!'
        : 'Sẵn sàng! Làm bài test để lộ trình chính xác hơn.',
      redirect_to: skipPlacement
        ? `/learn/${courseId}`
        : `/assessment/placement/${courseId}`,
    };
  }

  // ════════════════════════════════════════════════════════════
  // INTERNAL: Map current_status → badge metadata cho frontend
  // ════════════════════════════════════════════════════════════
  private _getStatusBadge(status: string) {
    const map: Record<string, { color: string; label: string }> = {
      focus       : { color: 'blue',  label: 'Ưu tiên'        },
      normal      : { color: 'gray',  label: 'Cần học'         },
      skip        : { color: 'gray',  label: 'Có thể bỏ qua'   },
      weak        : { color: 'red',   label: 'Cần ôn lại'      },
      needs_review: { color: 'orange',label: 'Nên xem lại'     },
      strong      : { color: 'green', label: 'Đã thành thạo'   },
    };
    return map[status] ?? { color: 'gray', label: status };
  }
}