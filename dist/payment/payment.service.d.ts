import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { PaymentOrder } from './entities/payment-order.entity';
import { PaymentOrderItem } from './entities/payment-order-item.entity';
import { CourseEnrollment } from './entities/course-enrollment.entity';
import { Course } from '../course_premium/entities/course.entity';
import { CreatePaymentDto, MomoCallbackDto } from './dto/payment.dto';
export declare class PaymentService {
    private readonly cfg;
    private readonly orderRepo;
    private readonly itemRepo;
    private readonly enrollRepo;
    private readonly courseRepo;
    private readonly premiumDS;
    private readonly logger;
    private readonly MOMO;
    constructor(cfg: ConfigService, orderRepo: Repository<PaymentOrder>, itemRepo: Repository<PaymentOrderItem>, enrollRepo: Repository<CourseEnrollment>, courseRepo: Repository<Course>, premiumDS: DataSource);
    private sign;
    getCourses(userId?: number): Promise<any[]>;
    createPayment(dto: CreatePaymentDto): Promise<{
        payUrl: string;
        orderId: string;
    }>;
    handleCallback(body: MomoCallbackDto): Promise<{
        message: string;
    }>;
    getOrderStatus(momoOrderId: string): Promise<{
        orderId: string;
        status: import("./entities/payment-order.entity").OrderStatus;
        totalAmount: number;
        resultCode: number;
        paidAt: Date;
        courses: {
            course_id: number;
            course_name: string;
            final_price: number;
        }[];
    }>;
    getUserEnrollments(userId: number): Promise<{
        enrollment_id: number;
        course_id: number;
        course_name: string;
        language_code: string;
        access_type: import("./entities/course-enrollment.entity").AccessType;
        enrolled_at: Date;
        is_completed: number;
    }[]>;
}
