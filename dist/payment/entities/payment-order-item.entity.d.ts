import { PaymentOrder } from './payment-order.entity';
import { Course } from '../../course_premium/entities/course.entity';
export declare class PaymentOrderItem {
    item_id: number;
    order_id: number;
    course_id: number;
    course_name: string;
    unit_price: number;
    final_price: number;
    discount_pct: number;
    order: PaymentOrder;
    course: Course;
}
