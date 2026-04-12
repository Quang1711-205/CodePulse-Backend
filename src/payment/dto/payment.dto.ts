import { IsArray, IsInt, IsOptional, IsString, Min, ArrayNotEmpty } from 'class-validator';

// ── POST /api/payment/create ─────────────────────────────────
export class CreatePaymentDto {
  @IsInt()
  userId: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  courseIds: number[];          // 1 hoặc nhiều khóa học cùng lúc

  @IsOptional()
  @IsString()
  note?: string;
}

// ── POST /callback (MoMo IPN) ────────────────────────────────
export class MomoCallbackDto {
  partnerCode:  string;
  orderId:      string;
  requestId:    string;
  amount:       number;
  orderInfo:    string;
  orderType:    string;
  transId:      number;
  resultCode:   number;
  message:      string;
  payType:      string;
  responseTime: number;
  extraData:    string;
  signature:    string;
}

// ── Response: danh sách khóa học ────────────────────────────
export class CourseResponseDto {
  course_id:       number;
  language_code:   string;
  course_name:     string;
  slug:            string;
  short_desc:      string;
  thumbnail_url:   string;
  price:           number;
  original_price:  number;
  difficulty_level: string;
  estimated_hours: number;
  total_sections:  number;
  discount_pct:    number;      // % giảm nếu có
  is_enrolled:     boolean;     // user đã mua chưa
}