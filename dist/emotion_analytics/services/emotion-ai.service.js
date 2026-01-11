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
var EmotionAiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionAiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
let EmotionAiService = EmotionAiService_1 = class EmotionAiService {
    constructor(httpService, configService) {
        this.httpService = httpService;
        this.configService = configService;
        this.logger = new common_1.Logger(EmotionAiService_1.name);
        this.aiBaseUrl = this.configService.get('AI_SERVICE_URL', 'http://localhost:8001');
        this.timeout = this.configService.get('AI_TIMEOUT', 10000);
        this.logger.log(`AI Service URL: ${this.aiBaseUrl}`);
    }
    async addKeystroke(keystroke) {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService
                .post(`${this.aiBaseUrl}/api/keystroke/add`, keystroke, {
                timeout: this.timeout,
            })
                .pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(`Add keystroke failed: ${error.message}`, error.response?.data);
                throw new common_1.HttpException('AI service unavailable', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            })));
            return data;
        }
        catch (error) {
            this.logger.error(`Add keystroke error: ${error.message}`);
            throw error;
        }
    }
    async getRealtimePrediction() {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService
                .get(`${this.aiBaseUrl}/api/predict/realtime`, {
                timeout: this.timeout,
            })
                .pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(`Get prediction failed: ${error.message}`, error.response?.data);
                throw new common_1.HttpException('AI service unavailable', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            })));
            if (data.status === 'waiting') {
                return null;
            }
            return data;
        }
        catch (error) {
            this.logger.error(`Get prediction error: ${error.message}`);
            throw error;
        }
    }
    async predictFromKeystrokes(keystrokes) {
        try {
            if (keystrokes.length < 10) {
                throw new common_1.HttpException('Need at least 10 keystrokes', common_1.HttpStatus.BAD_REQUEST);
            }
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService
                .post(`${this.aiBaseUrl}/api/predict/keystrokes`, keystrokes, {
                timeout: this.timeout,
            })
                .pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(`Predict from keystrokes failed: ${error.message}`, error.response?.data);
                throw new common_1.HttpException('AI prediction failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            })));
            return data;
        }
        catch (error) {
            this.logger.error(`Predict from keystrokes error: ${error.message}`);
            throw error;
        }
    }
    async predictFromFeatures(features) {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService
                .post(`${this.aiBaseUrl}/api/predict/features`, { features }, {
                timeout: this.timeout,
            })
                .pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(`Predict from features failed: ${error.message}`, error.response?.data);
                throw new common_1.HttpException('AI prediction failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            })));
            return data;
        }
        catch (error) {
            this.logger.error(`Predict from features error: ${error.message}`);
            throw error;
        }
    }
    async resetBuffer() {
        try {
            await (0, rxjs_1.firstValueFrom)(this.httpService
                .post(`${this.aiBaseUrl}/api/buffer/reset`, {}, {
                timeout: 5000,
            })
                .pipe((0, rxjs_1.catchError)((error) => {
                this.logger.warn(`Reset buffer failed: ${error.message}`);
                throw error;
            })));
            this.logger.log('AI buffer reset successfully');
        }
        catch (error) {
            this.logger.warn(`Reset buffer error (ignored): ${error.message}`);
        }
    }
    async checkHealth() {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.aiBaseUrl}/api/health`, {
                timeout: 3000,
            }));
            return data.status === 'healthy' && data.model_loaded === true;
        }
        catch (error) {
            this.logger.error(`AI health check failed: ${error.message}`);
            return false;
        }
    }
    async getModelInfo() {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.aiBaseUrl}/api/model/info`, {
                timeout: 5000,
            }));
            return data;
        }
        catch (error) {
            this.logger.error(`Get model info failed: ${error.message}`);
            return null;
        }
    }
};
exports.EmotionAiService = EmotionAiService;
exports.EmotionAiService = EmotionAiService = EmotionAiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService])
], EmotionAiService);
//# sourceMappingURL=emotion-ai.service.js.map