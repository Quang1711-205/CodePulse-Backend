import {
  Injectable, BadRequestException,
  NotFoundException, Logger,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, In }          from 'typeorm';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService }       from '@nestjs/config';

import { PaymentOrder }        from './entities/payment-order.entity';
import { PaymentOrderItem }    from './entities/payment-order-item.entity';
import { CourseEnrollment }    from './entities/course-enrollment.entity';
import { Course }            from '../course_premium/entities/course.entity';
import { CreatePaymentDto, MomoCallbackDto } from './dto/payment.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  // MoMo config từ .env
  private readonly MOMO = {
    accessKey   : this.cfg.get<string>('MOMO_ACCESS_KEY'),
    secretKey   : this.cfg.get<string>('MOMO_SECRET_KEY'),
    partnerCode : this.cfg.get<string>('MOMO_PARTNER_CODE'),
    orderInfo   : this.cfg.get<string>('MOMO_ORDER_INFO'),
    redirectUrl : this.cfg.get<string>('MOMO_REDIRECT_URL'),
    ipnUrl      : this.cfg.get<string>('MOMO_IPN_URL'),
    requestType : this.cfg.get<string>('MOMO_REQUEST_TYPE'),
    endpoint    : this.cfg.get<string>('MOMO_ENDPOINT'),
  };

  constructor(
    private readonly cfg: ConfigService,

    // ── Repositories từ DB premium ──────────────────────────────
    @InjectRepository(PaymentOrder,     'premium')
    private readonly orderRepo: Repository<PaymentOrder>,

    @InjectRepository(PaymentOrderItem, 'premium')
    private readonly itemRepo: Repository<PaymentOrderItem>,

    @InjectRepository(CourseEnrollment, 'premium')
    private readonly enrollRepo: Repository<CourseEnrollment>,

    @InjectRepository(Course,           'premium')
    private readonly courseRepo: Repository<Course>,

    // ── DataSource premium để transaction ──────────────────────
    @InjectDataSource('premium')
    private readonly premiumDS: DataSource,
  ) {}

  // ── Helper: tạo chữ ký HMAC-SHA256 ───────────────────────────
  private sign(raw: string): string {
    return crypto
      .createHmac('sha256', this.MOMO.secretKey)
      .update(raw)
      .digest('hex');
  }

  // ══════════════════════════════════════════════════════════════
  // Lấy danh sách khóa học + trạng thái đã mua của user
  // GET /api/courses?userId=xxx
  // ══════════════════════════════════════════════════════════════
  async getCourses(userId?: number): Promise<any[]> {
    const courses = await this.courseRepo.find({
      where: { is_active: 1 },
      order: { display_order: 'ASC' },
    });

    // Kiểm tra user đã enroll những khóa nào
    let enrolledCourseIds: number[] = [];
    if (userId) {
      const enrollments = await this.enrollRepo.find({
        where: { user_id: userId, status: 'active' },
        select: ['course_id'],
      });
      enrolledCourseIds = enrollments.map((e) => e.course_id);
    }

    return courses.map((c) => ({
      course_id       : c.course_id,
      language_code   : c.language_code,
      course_name     : c.course_name,
      slug            : c.slug,
      short_desc      : c.short_desc,
      thumbnail_url   : c.thumbnail_url,
      price           : Number(c.price),
      original_price  : c.original_price ? Number(c.original_price) : null,
      difficulty_level: c.difficulty_level,
      estimated_hours : c.estimated_hours,
      total_sections  : c.total_sections,
      discount_pct    : c.original_price
        ? Math.round((1 - Number(c.price) / Number(c.original_price)) * 100)
        : 0,
      is_enrolled     : enrolledCourseIds.includes(c.course_id),
    }));
  }

  // ══════════════════════════════════════════════════════════════
  // Tạo payment URL MoMo (hỗ trợ mua nhiều khóa cùng lúc)
  // POST /api/payment/create
  // ══════════════════════════════════════════════════════════════
  async createPayment(dto: CreatePaymentDto): Promise<{ payUrl: string; orderId: string }> {
    // 1. Lấy thông tin các khóa học
    const courses = await this.courseRepo.find({
      where: { course_id: In(dto.courseIds), is_active: 1 },
    });

    if (courses.length !== dto.courseIds.length) {
      throw new NotFoundException('Một hoặc nhiều khóa học không tồn tại');
    }

    // 2. Kiểm tra user chưa mua khoá nào trong danh sách
    const alreadyEnrolled = await this.enrollRepo.find({
      where: {
        user_id   : dto.userId,
        course_id : In(dto.courseIds),
        status    : 'active',
      },
    });
    if (alreadyEnrolled.length > 0) {
      const names = alreadyEnrolled.map((e) => e.course_id).join(', ');
      throw new BadRequestException(`Bạn đã sở hữu khóa học: ${names}`);
    }

    // 3. Tính tổng tiền
    const totalAmount = courses.reduce((sum, c) => sum + Number(c.price), 0);

    // 4. Tạo orderId & requestId
    const orderId   = `${this.MOMO.partnerCode}-${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const requestId = uuidv4().replace(/-/g, '');

    // 5. ExtraData — encode thông tin để dùng ở trang result
    const extraData = Buffer.from(
      JSON.stringify({
        userId   : dto.userId,
        courseIds: dto.courseIds,
        orderId,
      }),
    ).toString('base64');

    // 6. Tạo chữ ký HMAC-SHA256 đúng thứ tự alphabet
    const rawSignature =
      `accessKey=${this.MOMO.accessKey}` +
      `&amount=${totalAmount}` +
      `&extraData=${extraData}` +
      `&ipnUrl=${this.MOMO.ipnUrl}` +
      `&orderId=${orderId}` +
      `&orderInfo=${this.MOMO.orderInfo}` +
      `&partnerCode=${this.MOMO.partnerCode}` +
      `&redirectUrl=${this.MOMO.redirectUrl}` +
      `&requestId=${requestId}` +
      `&requestType=${this.MOMO.requestType}`;

    const signature = this.sign(rawSignature);

    this.logger.log(`[createPayment] userId=${dto.userId} courses=${dto.courseIds} total=${totalAmount}`);
    this.logger.debug(`rawSignature: ${rawSignature}`);

    // 7. Gọi MoMo API
    const payload = {
      partnerCode : this.MOMO.partnerCode,
      accessKey   : this.MOMO.accessKey,
      requestId,
      amount      : totalAmount,
      orderId,
      orderInfo   : this.MOMO.orderInfo,
      redirectUrl : this.MOMO.redirectUrl,
      ipnUrl      : this.MOMO.ipnUrl,
      extraData,
      requestType : this.MOMO.requestType,
      signature,
      lang        : 'vi',
      autoCapture : true,
      orderGroupId: '',
    };

    const resp = await fetch(this.MOMO.endpoint, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify(payload),
    });
    const data = await resp.json() as any;

    this.logger.log(`[MoMo response] resultCode=${data.resultCode} msg=${data.message}`);

    if (data.resultCode !== 0) {
      throw new BadRequestException(`MoMo: ${data.message} (code ${data.resultCode})`);
    }

    // 8. Lưu order PENDING vào DB — dùng transaction
    await this.premiumDS.transaction(async (em) => {
      const order = em.create(PaymentOrder, {
        user_id       : dto.userId,
        momo_order_id : orderId,
        total_amount  : totalAmount,
        status        : 'pending',
        extra_data    : extraData,
        note          : dto.note,
      });
      await em.save(order);

      // Lưu từng item
      const items = courses.map((c) =>
        em.create(PaymentOrderItem, {
          order_id   : order.order_id,
          course_id  : c.course_id,
          course_name: c.course_name,
          unit_price : Number(c.price),
          final_price: Number(c.price),
          discount_pct: c.original_price
            ? Math.round((1 - Number(c.price) / Number(c.original_price)) * 100)
            : 0,
        }),
      );
      await em.save(items);
    });

    return { payUrl: data.payUrl, orderId };
  }

  // ══════════════════════════════════════════════════════════════
  // MoMo IPN Callback — POST /callback
  // Verify signature → cập nhật order → kích hoạt enrollment
  // ══════════════════════════════════════════════════════════════
  async handleCallback(body: MomoCallbackDto): Promise<{ message: string }> {
    // 1. Verify signature
    const rawSignature =
      `accessKey=${this.MOMO.accessKey}` +
      `&amount=${body.amount}` +
      `&extraData=${body.extraData ?? ''}` +
      `&message=${body.message ?? ''}` +
      `&orderId=${body.orderId}` +
      `&orderInfo=${body.orderInfo ?? ''}` +
      `&orderType=${body.orderType ?? ''}` +
      `&partnerCode=${body.partnerCode}` +
      `&payType=${body.payType ?? ''}` +
      `&requestId=${body.requestId}` +
      `&responseTime=${body.responseTime}` +
      `&resultCode=${body.resultCode}` +
      `&transId=${body.transId ?? ''}`;

    const expected = this.sign(rawSignature);
    if (body.signature !== expected) {
      this.logger.warn(`[callback] Signature mismatch! orderId=${body.orderId}`);
      return { message: 'invalid signature' };
    }

    // 2. Tìm order
    const order = await this.orderRepo.findOne({
      where: { momo_order_id: body.orderId },
      relations: ['items'],
    });
    if (!order) {
      this.logger.warn(`[callback] Order không tìm thấy: ${body.orderId}`);
      return { message: 'order not found' };
    }

    // 3. Tránh xử lý 2 lần
    if (order.status !== 'pending') {
      this.logger.log(`[callback] Order đã xử lý rồi: ${body.orderId} status=${order.status}`);
      return { message: 'already processed' };
    }

    // 4. Cập nhật order + kích hoạt enrollment (trong transaction)
    await this.premiumDS.transaction(async (em) => {
      order.result_code   = body.resultCode;
      order.momo_trans_id = body.transId;
      order.momo_message  = body.message;

      if (body.resultCode === 0) {
        // ✅ Thanh toán thành công
        order.status  = 'success';
        order.paid_at = new Date();
        await em.save(order);

        // Tạo enrollment cho từng khóa trong order
        const enrollments = order.items.map((item) =>
          em.create(CourseEnrollment, {
            user_id    : order.user_id,
            course_id  : item.course_id,
            order_id   : order.order_id,
            access_type: 'paid',
            status     : 'active',
          }),
        );
        // INSERT IGNORE nếu đã enroll (phòng callback gọi 2 lần)
        for (const e of enrollments) {
          await em
            .createQueryBuilder()
            .insert()
            .into(CourseEnrollment)
            .values(e)
            .orIgnore()           // UNIQUE uq_user_course bảo vệ
            .execute();
        }

        // Cập nhật cache enrollment_count trong courses
        for (const item of order.items) {
          await em
            .createQueryBuilder()
            .update(Course)
            .set({ total_sections: () => 'total_sections' })  // placeholder, dùng raw nếu cần
            .where('course_id = :id', { id: item.course_id })
            .execute();
        }

        this.logger.log(
          `✅ [callback] SUCCESS orderId=${body.orderId} ` +
          `userId=${order.user_id} amount=${body.amount} ` +
          `courses=${order.items.map((i) => i.course_id)}`,
        );
      } else {
        // ❌ Thất bại hoặc hủy
        order.status = body.resultCode === 1006 ? 'cancelled' : 'failed';
        await em.save(order);
        this.logger.log(`❌ [callback] FAILED orderId=${body.orderId} code=${body.resultCode}`);
      }
    });

    return { message: 'ok' };
  }

  // ══════════════════════════════════════════════════════════════
  // Kiểm tra trạng thái đơn hàng (frontend polling sau redirect)
  // GET /api/payment/status/:orderId
  // ══════════════════════════════════════════════════════════════
  async getOrderStatus(momoOrderId: string) {
    const order = await this.orderRepo.findOne({
      where    : { momo_order_id: momoOrderId },
      relations: ['items'],
    });
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng');

    return {
      orderId     : order.momo_order_id,
      status      : order.status,
      totalAmount : Number(order.total_amount),
      resultCode  : order.result_code,
      paidAt      : order.paid_at,
      courses     : order.items.map((i) => ({
        course_id  : i.course_id,
        course_name: i.course_name,
        final_price: Number(i.final_price),
      })),
    };
  }

  // ══════════════════════════════════════════════════════════════
  // Kiểm tra user đã enroll khóa học chưa
  // GET /api/payment/enrollment/:userId
  // ══════════════════════════════════════════════════════════════
  async getUserEnrollments(userId: number) {
    const enrollments = await this.enrollRepo.find({
      where    : { user_id: userId, status: 'active' },
      relations: ['course'],
      order    : { enrolled_at: 'DESC' },
    });

    return enrollments.map((e) => ({
      enrollment_id: e.enrollment_id,
      course_id    : e.course_id,
      course_name  : e.course?.course_name,
      language_code: e.course?.language_code,
      access_type  : e.access_type,
      enrolled_at  : e.enrolled_at,
      is_completed : e.is_completed,
    }));
  }
}