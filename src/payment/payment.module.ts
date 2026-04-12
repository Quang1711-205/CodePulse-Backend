// ── payment.module.ts ────────────────────────────────────────
import { Module }          from '@nestjs/common';
import { TypeOrmModule }   from '@nestjs/typeorm';
import { PaymentController, MomoCallbackController, MomoRedirectController } from './payment.controller';
import { PaymentService }    from './payment.service';
import { PaymentOrder }      from './entities/payment-order.entity';
import { PaymentOrderItem }  from './entities/payment-order-item.entity';
import { CourseEnrollment }  from './entities/course-enrollment.entity';
import { Course }            from '../course_premium/entities/course.entity';

export { PaymentModule };

@Module({
  imports: [
    // ⚠️ Bắt buộc phải truyền 'premium' — đây là nguyên nhân lỗi
    // "Table 'learn_code.courses' doesn't exist"
    // Nếu không có 'premium', TypeORM dùng connection default (learn_code)
    TypeOrmModule.forFeature(
      [PaymentOrder, PaymentOrderItem, CourseEnrollment, Course],
      'premium',  // ← connection name khớp với app.module.ts
    ),
  ],
  controllers: [
    PaymentController,
    MomoCallbackController,  // POST /callback
    MomoRedirectController,  // GET  /payment/redirect
  ],
  providers  : [PaymentService],
  exports    : [PaymentService],
})
class PaymentModule {}