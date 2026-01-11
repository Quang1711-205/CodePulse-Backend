"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const auth_module_1 = require("./auth/auth.module");
const user_progress_module_1 = require("./user-progress/user-progress.module");
const lessons_module_1 = require("./lessons/lessons.module");
const exercises_module_1 = require("./exercises/exercises.module");
const learning_paths_module_1 = require("./learning-paths/learning-paths.module");
const ai_hint_module_1 = require("./ai-hint/ai-hint.module");
const emotion_analytics_module_1 = require("./emotion_analytics/emotion-analytics.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRoot({
                type: 'mysql',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT) || 3306,
                username: process.env.DB_USERNAME || 'root',
                password: process.env.DB_PASSWORD || '123456',
                database: process.env.DB_DATABASE || 'learn_code',
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                synchronize: false,
                logging: true,
            }),
            typeorm_1.TypeOrmModule.forRoot({
                name: 'emotionDB',
                type: 'mysql',
                host: process.env.EMOTION_DB_HOST || 'localhost',
                port: parseInt(process.env.EMOTION_DB_PORT) || 3306,
                username: process.env.EMOTION_DB_USERNAME || 'root',
                password: process.env.EMOTION_DB_PASSWORD || '123456',
                database: process.env.EMOTION_DB_DATABASE || 'emotion_analytics',
                entities: [__dirname + '/emotion_analytics/**/*.entity{.ts,.js}'],
                synchronize: false,
                logging: true,
            }),
            auth_module_1.AuthModule,
            user_progress_module_1.UserProgressModule,
            lessons_module_1.LessonsModule,
            exercises_module_1.ExercisesModule,
            learning_paths_module_1.LearningPathsModule,
            ai_hint_module_1.AIHintModule,
            emotion_analytics_module_1.EmotionAnalyticsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map