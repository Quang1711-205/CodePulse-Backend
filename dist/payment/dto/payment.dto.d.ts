export declare class CreatePaymentDto {
    userId: number;
    courseIds: number[];
    note?: string;
}
export declare class MomoCallbackDto {
    partnerCode: string;
    orderId: string;
    requestId: string;
    amount: number;
    orderInfo: string;
    orderType: string;
    transId: number;
    resultCode: number;
    message: string;
    payType: string;
    responseTime: number;
    extraData: string;
    signature: string;
}
export declare class CourseResponseDto {
    course_id: number;
    language_code: string;
    course_name: string;
    slug: string;
    short_desc: string;
    thumbnail_url: string;
    price: number;
    original_price: number;
    difficulty_level: string;
    estimated_hours: number;
    total_sections: number;
    discount_pct: number;
    is_enrolled: boolean;
}
