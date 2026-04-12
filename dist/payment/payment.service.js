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
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto = require("crypto");
const uuid_1 = require("uuid");
const config_1 = require("@nestjs/config");
const payment_order_entity_1 = require("./entities/payment-order.entity");
const payment_order_item_entity_1 = require("./entities/payment-order-item.entity");
const course_enrollment_entity_1 = require("./entities/course-enrollment.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
let PaymentService = PaymentService_1 = class PaymentService {
    constructor(cfg, orderRepo, itemRepo, enrollRepo, courseRepo, premiumDS) {
        this.cfg = cfg;
        this.orderRepo = orderRepo;
        this.itemRepo = itemRepo;
        this.enrollRepo = enrollRepo;
        this.courseRepo = courseRepo;
        this.premiumDS = premiumDS;
        this.logger = new common_1.Logger(PaymentService_1.name);
        this.MOMO = {
            accessKey: this.cfg.get('MOMO_ACCESS_KEY'),
            secretKey: this.cfg.get('MOMO_SECRET_KEY'),
            partnerCode: this.cfg.get('MOMO_PARTNER_CODE'),
            orderInfo: this.cfg.get('MOMO_ORDER_INFO'),
            redirectUrl: this.cfg.get('MOMO_REDIRECT_URL'),
            ipnUrl: this.cfg.get('MOMO_IPN_URL'),
            requestType: this.cfg.get('MOMO_REQUEST_TYPE'),
            endpoint: this.cfg.get('MOMO_ENDPOINT'),
        };
    }
    sign(raw) {
        return crypto
            .createHmac('sha256', this.MOMO.secretKey)
            .update(raw)
            .digest('hex');
    }
    async getCourses(userId) {
        const courses = await this.courseRepo.find({
            where: { is_active: 1 },
            order: { display_order: 'ASC' },
        });
        let enrolledCourseIds = [];
        if (userId) {
            const enrollments = await this.enrollRepo.find({
                where: { user_id: userId, status: 'active' },
                select: ['course_id'],
            });
            enrolledCourseIds = enrollments.map((e) => e.course_id);
        }
        return courses.map((c) => ({
            course_id: c.course_id,
            language_code: c.language_code,
            course_name: c.course_name,
            slug: c.slug,
            short_desc: c.short_desc,
            thumbnail_url: c.thumbnail_url,
            price: Number(c.price),
            original_price: c.original_price ? Number(c.original_price) : null,
            difficulty_level: c.difficulty_level,
            estimated_hours: c.estimated_hours,
            total_sections: c.total_sections,
            discount_pct: c.original_price
                ? Math.round((1 - Number(c.price) / Number(c.original_price)) * 100)
                : 0,
            is_enrolled: enrolledCourseIds.includes(c.course_id),
        }));
    }
    async createPayment(dto) {
        const courses = await this.courseRepo.find({
            where: { course_id: (0, typeorm_2.In)(dto.courseIds), is_active: 1 },
        });
        if (courses.length !== dto.courseIds.length) {
            throw new common_1.NotFoundException('Một hoặc nhiều khóa học không tồn tại');
        }
        const alreadyEnrolled = await this.enrollRepo.find({
            where: {
                user_id: dto.userId,
                course_id: (0, typeorm_2.In)(dto.courseIds),
                status: 'active',
            },
        });
        if (alreadyEnrolled.length > 0) {
            const names = alreadyEnrolled.map((e) => e.course_id).join(', ');
            throw new common_1.BadRequestException(`Bạn đã sở hữu khóa học: ${names}`);
        }
        const totalAmount = courses.reduce((sum, c) => sum + Number(c.price), 0);
        const orderId = `${this.MOMO.partnerCode}-${(0, uuid_1.v4)().replace(/-/g, '').slice(0, 16)}`;
        const requestId = (0, uuid_1.v4)().replace(/-/g, '');
        const extraData = Buffer.from(JSON.stringify({
            userId: dto.userId,
            courseIds: dto.courseIds,
            orderId,
        })).toString('base64');
        const rawSignature = `accessKey=${this.MOMO.accessKey}` +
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
        const payload = {
            partnerCode: this.MOMO.partnerCode,
            accessKey: this.MOMO.accessKey,
            requestId,
            amount: totalAmount,
            orderId,
            orderInfo: this.MOMO.orderInfo,
            redirectUrl: this.MOMO.redirectUrl,
            ipnUrl: this.MOMO.ipnUrl,
            extraData,
            requestType: this.MOMO.requestType,
            signature,
            lang: 'vi',
            autoCapture: true,
            orderGroupId: '',
        };
        const resp = await fetch(this.MOMO.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await resp.json();
        this.logger.log(`[MoMo response] resultCode=${data.resultCode} msg=${data.message}`);
        if (data.resultCode !== 0) {
            throw new common_1.BadRequestException(`MoMo: ${data.message} (code ${data.resultCode})`);
        }
        await this.premiumDS.transaction(async (em) => {
            const order = em.create(payment_order_entity_1.PaymentOrder, {
                user_id: dto.userId,
                momo_order_id: orderId,
                total_amount: totalAmount,
                status: 'pending',
                extra_data: extraData,
                note: dto.note,
            });
            await em.save(order);
            const items = courses.map((c) => em.create(payment_order_item_entity_1.PaymentOrderItem, {
                order_id: order.order_id,
                course_id: c.course_id,
                course_name: c.course_name,
                unit_price: Number(c.price),
                final_price: Number(c.price),
                discount_pct: c.original_price
                    ? Math.round((1 - Number(c.price) / Number(c.original_price)) * 100)
                    : 0,
            }));
            await em.save(items);
        });
        return { payUrl: data.payUrl, orderId };
    }
    async handleCallback(body) {
        const rawSignature = `accessKey=${this.MOMO.accessKey}` +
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
        const order = await this.orderRepo.findOne({
            where: { momo_order_id: body.orderId },
            relations: ['items'],
        });
        if (!order) {
            this.logger.warn(`[callback] Order không tìm thấy: ${body.orderId}`);
            return { message: 'order not found' };
        }
        if (order.status !== 'pending') {
            this.logger.log(`[callback] Order đã xử lý rồi: ${body.orderId} status=${order.status}`);
            return { message: 'already processed' };
        }
        await this.premiumDS.transaction(async (em) => {
            order.result_code = body.resultCode;
            order.momo_trans_id = body.transId;
            order.momo_message = body.message;
            if (body.resultCode === 0) {
                order.status = 'success';
                order.paid_at = new Date();
                await em.save(order);
                const enrollments = order.items.map((item) => em.create(course_enrollment_entity_1.CourseEnrollment, {
                    user_id: order.user_id,
                    course_id: item.course_id,
                    order_id: order.order_id,
                    access_type: 'paid',
                    status: 'active',
                }));
                for (const e of enrollments) {
                    await em
                        .createQueryBuilder()
                        .insert()
                        .into(course_enrollment_entity_1.CourseEnrollment)
                        .values(e)
                        .orIgnore()
                        .execute();
                }
                for (const item of order.items) {
                    await em
                        .createQueryBuilder()
                        .update(course_entity_1.Course)
                        .set({ total_sections: () => 'total_sections' })
                        .where('course_id = :id', { id: item.course_id })
                        .execute();
                }
                this.logger.log(`✅ [callback] SUCCESS orderId=${body.orderId} ` +
                    `userId=${order.user_id} amount=${body.amount} ` +
                    `courses=${order.items.map((i) => i.course_id)}`);
            }
            else {
                order.status = body.resultCode === 1006 ? 'cancelled' : 'failed';
                await em.save(order);
                this.logger.log(`❌ [callback] FAILED orderId=${body.orderId} code=${body.resultCode}`);
            }
        });
        return { message: 'ok' };
    }
    async getOrderStatus(momoOrderId) {
        const order = await this.orderRepo.findOne({
            where: { momo_order_id: momoOrderId },
            relations: ['items'],
        });
        if (!order)
            throw new common_1.NotFoundException('Không tìm thấy đơn hàng');
        return {
            orderId: order.momo_order_id,
            status: order.status,
            totalAmount: Number(order.total_amount),
            resultCode: order.result_code,
            paidAt: order.paid_at,
            courses: order.items.map((i) => ({
                course_id: i.course_id,
                course_name: i.course_name,
                final_price: Number(i.final_price),
            })),
        };
    }
    async getUserEnrollments(userId) {
        const enrollments = await this.enrollRepo.find({
            where: { user_id: userId, status: 'active' },
            relations: ['course'],
            order: { enrolled_at: 'DESC' },
        });
        return enrollments.map((e) => ({
            enrollment_id: e.enrollment_id,
            course_id: e.course_id,
            course_name: e.course?.course_name,
            language_code: e.course?.language_code,
            access_type: e.access_type,
            enrolled_at: e.enrolled_at,
            is_completed: e.is_completed,
        }));
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(payment_order_entity_1.PaymentOrder, 'premium')),
    __param(2, (0, typeorm_1.InjectRepository)(payment_order_item_entity_1.PaymentOrderItem, 'premium')),
    __param(3, (0, typeorm_1.InjectRepository)(course_enrollment_entity_1.CourseEnrollment, 'premium')),
    __param(4, (0, typeorm_1.InjectRepository)(course_entity_1.Course, 'premium')),
    __param(5, (0, typeorm_1.InjectDataSource)('premium')),
    __metadata("design:paramtypes", [config_1.ConfigService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], PaymentService);
//# sourceMappingURL=payment.service.js.map