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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentOrderItem = void 0;
const typeorm_1 = require("typeorm");
const payment_order_entity_1 = require("./payment-order.entity");
const course_entity_1 = require("../../course_premium/entities/course.entity");
let PaymentOrderItem = class PaymentOrderItem {
};
exports.PaymentOrderItem = PaymentOrderItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "item_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "order_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 150 }),
    __metadata("design:type", String)
], PaymentOrderItem.prototype, "course_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 0 }),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "unit_price", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 0 }),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "final_price", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', default: 0 }),
    __metadata("design:type", Number)
], PaymentOrderItem.prototype, "discount_pct", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => payment_order_entity_1.PaymentOrder, (order) => order.items),
    (0, typeorm_1.JoinColumn)({ name: 'order_id' }),
    __metadata("design:type", payment_order_entity_1.PaymentOrder)
], PaymentOrderItem.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, (course) => course.order_items),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], PaymentOrderItem.prototype, "course", void 0);
exports.PaymentOrderItem = PaymentOrderItem = __decorate([
    (0, typeorm_1.Entity)({ name: 'payment_order_items' })
], PaymentOrderItem);
//# sourceMappingURL=payment-order-item.entity.js.map