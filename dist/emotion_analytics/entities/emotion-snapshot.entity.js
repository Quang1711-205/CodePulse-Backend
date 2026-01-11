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
exports.EmotionSnapshot = exports.EmotionStrength = exports.EmotionType = void 0;
const typeorm_1 = require("typeorm");
const emotion_session_entity_1 = require("./emotion-session.entity");
var EmotionType;
(function (EmotionType) {
    EmotionType["NEGATIVE"] = "negative";
    EmotionType["NEUTRAL"] = "neutral";
    EmotionType["POSITIVE"] = "positive";
})(EmotionType || (exports.EmotionType = EmotionType = {}));
var EmotionStrength;
(function (EmotionStrength) {
    EmotionStrength["LOW"] = "low";
    EmotionStrength["MEDIUM"] = "medium";
    EmotionStrength["HIGH"] = "high";
})(EmotionStrength || (exports.EmotionStrength = EmotionStrength = {}));
let EmotionSnapshot = class EmotionSnapshot {
};
exports.EmotionSnapshot = EmotionSnapshot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('increment', { type: 'bigint', unsigned: true }),
    __metadata("design:type", String)
], EmotionSnapshot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EmotionSnapshot.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EmotionType,
    }),
    __metadata("design:type", String)
], EmotionSnapshot.prototype, "emotion", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'emotion_vi',
        type: 'varchar',
        length: 20,
        comment: 'Tiêu cực/Bình thường/Tích cực',
    }),
    __metadata("design:type", String)
], EmotionSnapshot.prototype, "emotionVi", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 5,
        scale: 4,
        comment: '0.0000 - 1.0000',
    }),
    __metadata("design:type", Number)
], EmotionSnapshot.prototype, "confidence", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 5,
        scale: 4,
        comment: '0.0000 - 1.0000',
    }),
    __metadata("design:type", Number)
], EmotionSnapshot.prototype, "stability", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EmotionStrength,
    }),
    __metadata("design:type", String)
], EmotionSnapshot.prototype, "strength", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_reliable', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], EmotionSnapshot.prototype, "isReliable", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'json',
        comment: '{"negative": 0.2, "neutral": 0.3, "positive": 0.5}',
    }),
    __metadata("design:type", Object)
], EmotionSnapshot.prototype, "probabilities", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamp',
        precision: 3,
        comment: 'Thời điểm snapshot (ms precision)',
    }),
    __metadata("design:type", Date)
], EmotionSnapshot.prototype, "timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'elapsed_seconds',
        type: 'decimal',
        precision: 10,
        scale: 3,
        comment: 'Giây kể từ khi bắt đầu session',
    }),
    __metadata("design:type", Number)
], EmotionSnapshot.prototype, "elapsedSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'buffer_size',
        type: 'smallint',
        unsigned: true,
        nullable: true,
        comment: 'Số keystroke trong buffer',
    }),
    __metadata("design:type", Number)
], EmotionSnapshot.prototype, "bufferSize", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], EmotionSnapshot.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => emotion_session_entity_1.EmotionSession, (session) => session.snapshots, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", emotion_session_entity_1.EmotionSession)
], EmotionSnapshot.prototype, "session", void 0);
exports.EmotionSnapshot = EmotionSnapshot = __decorate([
    (0, typeorm_1.Entity)('emotion_snapshots'),
    (0, typeorm_1.Index)(['sessionId', 'timestamp']),
    (0, typeorm_1.Index)(['sessionId', 'elapsedSeconds']),
    (0, typeorm_1.Index)(['emotion']),
    (0, typeorm_1.Index)(['isReliable', 'confidence'])
], EmotionSnapshot);
//# sourceMappingURL=emotion-snapshot.entity.js.map