"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const payment_controller_1 = require("./payment.controller");
const payment_service_1 = require("./payment.service");
const payment_order_entity_1 = require("./entities/payment-order.entity");
const payment_order_item_entity_1 = require("./entities/payment-order-item.entity");
const course_enrollment_entity_1 = require("./entities/course-enrollment.entity");
const course_entity_1 = require("../course_premium/entities/course.entity");
let PaymentModule = class PaymentModule {
};
exports.PaymentModule = PaymentModule;
exports.PaymentModule = PaymentModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([payment_order_entity_1.PaymentOrder, payment_order_item_entity_1.PaymentOrderItem, course_enrollment_entity_1.CourseEnrollment, course_entity_1.Course], 'premium'),
        ],
        controllers: [
            payment_controller_1.PaymentController,
            payment_controller_1.MomoCallbackController,
            payment_controller_1.MomoRedirectController,
        ],
        providers: [payment_service_1.PaymentService],
        exports: [payment_service_1.PaymentService],
    })
], PaymentModule);
//# sourceMappingURL=payment.module.js.map