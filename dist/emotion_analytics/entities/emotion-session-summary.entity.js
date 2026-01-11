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
exports.EmotionSessionSummary = exports.AnalysisQuality = void 0;
const typeorm_1 = require("typeorm");
const emotion_session_entity_1 = require("./emotion-session.entity");
const emotion_snapshot_entity_1 = require("./emotion-snapshot.entity");
var AnalysisQuality;
(function (AnalysisQuality) {
    AnalysisQuality["EXCELLENT"] = "excellent";
    AnalysisQuality["GOOD"] = "good";
    AnalysisQuality["FAIR"] = "fair";
    AnalysisQuality["POOR"] = "poor";
})(AnalysisQuality || (exports.AnalysisQuality = AnalysisQuality = {}));
let EmotionSessionSummary = class EmotionSessionSummary {
};
exports.EmotionSessionSummary = EmotionSessionSummary;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('increment', { type: 'bigint', unsigned: true }),
    __metadata("design:type", String)
], EmotionSessionSummary.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'session_id',
        type: 'varchar',
        length: 36,
        unique: true,
    }),
    __metadata("design:type", String)
], EmotionSessionSummary.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'dominant_emotion',
        type: 'enum',
        enum: emotion_snapshot_entity_1.EmotionType,
    }),
    __metadata("design:type", String)
], EmotionSessionSummary.prototype, "dominantEmotion", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'emotion_distribution',
        type: 'json',
        comment: '{"negative": 25.5, "neutral": 30.2, "positive": 44.3}',
    }),
    __metadata("design:type", Object)
], EmotionSessionSummary.prototype, "emotionDistribution", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'mental_health_score',
        type: 'tinyint',
        unsigned: true,
        comment: '0-100, cao = tốt',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "mentalHealthScore", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'focus_score',
        type: 'tinyint',
        unsigned: true,
        comment: '0-100, cao = tập trung',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "focusScore", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'stress_score',
        type: 'tinyint',
        unsigned: true,
        comment: '0-100, cao = căng thẳng',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "stressScore", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'flow_time_seconds',
        type: 'int',
        unsigned: true,
        comment: 'Thời gian trong trạng thái flow (positive + high confidence)',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "flowTimeSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'positive_time_seconds',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "positiveTimeSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'neutral_time_seconds',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "neutralTimeSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'negative_time_seconds',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "negativeTimeSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_confidence',
        type: 'decimal',
        precision: 5,
        scale: 4,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "avgConfidence", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_stability',
        type: 'decimal',
        precision: 5,
        scale: 4,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "avgStability", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'reliability_rate',
        type: 'decimal',
        precision: 5,
        scale: 4,
        comment: 'Tỷ lệ snapshot reliable',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "reliabilityRate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'emotion_changes',
        type: 'int',
        unsigned: true,
        comment: 'Số lần đổi cảm xúc',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "emotionChanges", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'emotional_volatility',
        type: 'decimal',
        precision: 5,
        scale: 4,
        comment: '0-1, cao = dao động nhiều',
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "emotionalVolatility", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'peak_moments',
        type: 'json',
        nullable: true,
        comment: 'Top 3-5 thời điểm tích cực nhất',
    }),
    __metadata("design:type", Array)
], EmotionSessionSummary.prototype, "peakMoments", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'struggle_moments',
        type: 'json',
        nullable: true,
        comment: 'Top 3-5 thời điểm khó khăn nhất',
    }),
    __metadata("design:type", Array)
], EmotionSessionSummary.prototype, "struggleMoments", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'json',
        nullable: true,
        comment: 'Gợi ý cải thiện dựa trên pattern',
    }),
    __metadata("design:type", Array)
], EmotionSessionSummary.prototype, "suggestions", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'total_snapshots',
        type: 'int',
        unsigned: true,
    }),
    __metadata("design:type", Number)
], EmotionSessionSummary.prototype, "totalSnapshots", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'analysis_quality',
        type: 'enum',
        enum: AnalysisQuality,
    }),
    __metadata("design:type", String)
], EmotionSessionSummary.prototype, "analysisQuality", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], EmotionSessionSummary.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], EmotionSessionSummary.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => emotion_session_entity_1.EmotionSession, (session) => session.summary, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", emotion_session_entity_1.EmotionSession)
], EmotionSessionSummary.prototype, "session", void 0);
exports.EmotionSessionSummary = EmotionSessionSummary = __decorate([
    (0, typeorm_1.Entity)('emotion_session_summaries'),
    (0, typeorm_1.Index)(['dominantEmotion']),
    (0, typeorm_1.Index)(['mentalHealthScore']),
    (0, typeorm_1.Index)(['focusScore']),
    (0, typeorm_1.Index)(['createdAt'])
], EmotionSessionSummary);
//# sourceMappingURL=emotion-session-summary.entity.js.map