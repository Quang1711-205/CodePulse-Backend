"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FreePracticeModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const free_practice_controller_1 = require("./free-practice.controller");
const free_practice_service_1 = require("./free-practice.service");
const gemini_feedback_service_1 = require("./gemini-feedback.service");
const premium_1 = require("../entities/premium");
let FreePracticeModule = class FreePracticeModule {
};
exports.FreePracticeModule = FreePracticeModule;
exports.FreePracticeModule = FreePracticeModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                premium_1.PremiumExercise,
                premium_1.PremiumTestCase,
                premium_1.PremiumCodeSubmission,
                premium_1.PremiumUserExerciseStatus,
                premium_1.PremiumUserXpLog,
                premium_1.PremiumUserCourseProgress,
            ], 'premium'),
            axios_1.HttpModule.register({
                timeout: 30_000,
                maxRedirects: 3,
            }),
        ],
        controllers: [free_practice_controller_1.FreePracticeController],
        providers: [free_practice_service_1.FreePracticeService, gemini_feedback_service_1.GeminiFeedbackService],
        exports: [free_practice_service_1.FreePracticeService],
    })
], FreePracticeModule);
//# sourceMappingURL=free-practice.module.js.map