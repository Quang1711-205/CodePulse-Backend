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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PaymentController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MomoRedirectController = exports.MomoCallbackController = exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const payment_service_1 = require("./payment.service");
const payment_dto_1 = require("./dto/payment.dto");
let PaymentController = PaymentController_1 = class PaymentController {
    constructor(paymentService) {
        this.paymentService = paymentService;
        this.logger = new common_1.Logger(PaymentController_1.name);
    }
    getCourses(userId) {
        return this.paymentService.getCourses(userId ? +userId : undefined);
    }
    createPayment(dto) {
        return this.paymentService.createPayment(dto);
    }
    getOrderStatus(orderId) {
        return this.paymentService.getOrderStatus(orderId);
    }
    getEnrollments(userId) {
        return this.paymentService.getUserEnrollments(+userId);
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, common_1.Get)('courses'),
    __param(0, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getCourses", null);
__decorate([
    (0, common_1.Post)('payment/create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payment_dto_1.CreatePaymentDto]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "createPayment", null);
__decorate([
    (0, common_1.Get)('payment/status/:orderId'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getOrderStatus", null);
__decorate([
    (0, common_1.Get)('payment/enrollments/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getEnrollments", null);
exports.PaymentController = PaymentController = PaymentController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], PaymentController);
const common_2 = require("@nestjs/common");
const common_3 = require("@nestjs/common");
let MomoCallbackController = class MomoCallbackController {
    constructor(paymentService) {
        this.paymentService = paymentService;
        this.logger = new common_1.Logger('MomoCallback');
    }
    handleCallback(body) {
        this.logger.log(`[IPN] resultCode=${body.resultCode} orderId=${body.orderId}`);
        return this.paymentService.handleCallback(body);
    }
};
exports.MomoCallbackController = MomoCallbackController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payment_dto_1.MomoCallbackDto]),
    __metadata("design:returntype", void 0)
], MomoCallbackController.prototype, "handleCallback", null);
exports.MomoCallbackController = MomoCallbackController = __decorate([
    (0, common_2.Controller)('callback'),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], MomoCallbackController);
let MomoRedirectController = class MomoRedirectController {
    momoRedirect(query, res) {
        const params = new URLSearchParams(query).toString();
        return res.redirect(`http://localhost:3000/payment/result?${params}`);
    }
};
exports.MomoRedirectController = MomoRedirectController;
__decorate([
    (0, common_1.Get)('redirect'),
    __param(0, (0, common_3.Query)()),
    __param(1, (0, common_3.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MomoRedirectController.prototype, "momoRedirect", null);
exports.MomoRedirectController = MomoRedirectController = __decorate([
    (0, common_2.Controller)('payment')
], MomoRedirectController);
//# sourceMappingURL=payment.controller.js.map