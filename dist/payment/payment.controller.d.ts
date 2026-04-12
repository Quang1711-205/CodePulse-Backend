import { PaymentService } from './payment.service';
import { CreatePaymentDto, MomoCallbackDto } from './dto/payment.dto';
export declare class PaymentController {
    private readonly paymentService;
    private readonly logger;
    constructor(paymentService: PaymentService);
    getCourses(userId?: string): Promise<any[]>;
    createPayment(dto: CreatePaymentDto): Promise<{
        payUrl: string;
        orderId: string;
    }>;
    getOrderStatus(orderId: string): Promise<{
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
    getEnrollments(userId: string): Promise<{
        enrollment_id: number;
        course_id: number;
        course_name: string;
        language_code: string;
        access_type: import("./entities/course-enrollment.entity").AccessType;
        enrolled_at: Date;
        is_completed: number;
    }[]>;
}
import { Response } from 'express';
export declare class MomoCallbackController {
    private readonly paymentService;
    private readonly logger;
    constructor(paymentService: PaymentService);
    handleCallback(body: MomoCallbackDto): Promise<{
        message: string;
    }>;
}
export declare class MomoRedirectController {
    momoRedirect(query: Record<string, string>, res: Response): void;
}
