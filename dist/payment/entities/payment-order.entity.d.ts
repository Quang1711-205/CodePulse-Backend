import { PaymentOrderItem } from './payment-order-item.entity';
export type OrderStatus = 'pending' | 'success' | 'failed' | 'cancelled' | 'refunded';
export declare class PaymentOrder {
    order_id: number;
    user_id: number;
    momo_order_id: string;
    total_amount: number;
    status: OrderStatus;
    result_code: number;
    momo_trans_id: number;
    momo_message: string;
    extra_data: string;
    paid_at: Date;
    note: string;
    created_at: Date;
    updated_at: Date;
    items: PaymentOrderItem[];
}
