import {
  Controller, Post, Get, Body, Param,
  Query, HttpCode, HttpStatus, Logger,
} from '@nestjs/common';
import { PaymentService }    from './payment.service';
import { CreatePaymentDto, MomoCallbackDto } from './dto/payment.dto';

// Routes sau khi có global prefix /api:
//   GET  /api/courses
//   POST /api/payment/create
//   POST /api/callback          ← MoMo IPN (ngoài global prefix)
//   GET  /api/payment/status/:orderId
//   GET  /api/payment/enrollments/:userId

@Controller()   // không thêm prefix — dùng global prefix từ main.ts
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(private readonly paymentService: PaymentService) {}

  // ── GET /api/courses ──────────────────────────────────────────
  @Get('courses')
  getCourses(@Query('userId') userId?: string) {
    return this.paymentService.getCourses(userId ? +userId : undefined);
  }

  // ── POST /api/payment/create ──────────────────────────────────
  @Post('payment/create')
  @HttpCode(HttpStatus.OK)
  createPayment(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createPayment(dto);
  }

  // ── POST /callback ────────────────────────────────────────────
  // MoMo IPN — đặt ngoài global prefix nên dùng @Controller riêng bên dưới
  // (xem MomoCallbackController)

  // ── GET /api/payment/status/:orderId ─────────────────────────
  @Get('payment/status/:orderId')
  getOrderStatus(@Param('orderId') orderId: string) {
    return this.paymentService.getOrderStatus(orderId);
  }

  // ── GET /api/payment/enrollments/:userId ──────────────────────
  @Get('payment/enrollments/:userId')
  getEnrollments(@Param('userId') userId: string) {
    return this.paymentService.getUserEnrollments(+userId);
  }
}

// ── Controllers NGOÀI global prefix /api ─────────────────────
// Vì MoMo gọi thẳng vào URL ngrok, không qua /api prefix
import { Controller as Ctrl } from '@nestjs/common';
import { Res, Query as Q }    from '@nestjs/common';
import { Response }            from 'express';

// POST /callback — MoMo IPN webhook
@Ctrl('callback')
export class MomoCallbackController {
  private readonly logger = new Logger('MomoCallback');
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  handleCallback(@Body() body: MomoCallbackDto) {
    this.logger.log(`[IPN] resultCode=${body.resultCode} orderId=${body.orderId}`);
    return this.paymentService.handleCallback(body);
  }
}

// GET /payment/redirect — MoMo redirect sau thanh toán
// MoMo gọi: https://ngrok.../payment/redirect?resultCode=0&orderId=...
// Backend nhận rồi redirect về localhost:3000/payment/result
@Ctrl('payment')
export class MomoRedirectController {
  @Get('redirect')
  momoRedirect(@Q() query: Record<string, string>, @Res() res: Response) {
    const params = new URLSearchParams(query).toString();
    // Redirect về frontend localhost — không qua ngrok
    return res.redirect(`http://localhost:3000/payment/result?${params}`);
  }
}